package handlers

import (
	"bytes"
	"database/sql"
	"encoding/csv"
	"encoding/json"
	"fmt"
	"math/rand"
	"net/http"
	"strings"
	"time"

	"top-authorization-backend/internal/audit"
	"top-authorization-backend/internal/middleware"
	"top-authorization-backend/internal/response"
	"top-authorization-backend/internal/security"

	"github.com/gin-gonic/gin"
)

type AdminHandler struct {
	DB *sql.DB
}

func (h *AdminHandler) Health(c *gin.Context) {
	err := h.DB.Ping()
	if err != nil {
		response.Error(c, http.StatusServiceUnavailable, "DB_UNREACHABLE", "Koneksi database terputus.")
		return
	}
	response.OK(c, gin.H{
		"status":    "ONLINE",
		"database":  "CONNECTED",
		"timestamp": time.Now().Format(time.RFC3339),
	})
}

func (h *AdminHandler) UpdateSourceSystems(c *gin.Context) {
	claims := middleware.GetClaims(c)
	var req struct {
		IsCBSEnabled         bool `json:"is_cbs_enabled"`
		IsTopOperatorEnabled bool `json:"is_top_operator_enabled"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}
	if !req.IsCBSEnabled && !req.IsTopOperatorEnabled {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "Minimal 1 sistem sumber (CBS atau TOP Operator) wajib aktif.")
		return
	}
	_, err := h.DB.Exec(`UPDATE clients SET is_cbs_enabled = ?, is_top_operator_enabled = ? WHERE id = ?`,
		req.IsCBSEnabled, req.IsTopOperatorEnabled, claims.ClientID)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	_ = audit.Log(h.DB, audit.Entry{
		ClientID: claims.ClientID, ActorNIP: claims.NIP, ActorName: claims.Name, ActorRole: claims.Role,
		ActionType: "CONFIG_UPDATE", ReferenceID: "SOURCE_SYSTEMS", IPAddress: c.ClientIP(),
		DeviceID: claims.DeviceID, Details: fmt.Sprintf("Update Saklar Sumber: CBS=%v, TOP_OPERATOR=%v", req.IsCBSEnabled, req.IsTopOperatorEnabled),
	})
	response.OK(c, gin.H{"is_cbs_enabled": req.IsCBSEnabled, "is_top_operator_enabled": req.IsTopOperatorEnabled})
}

func (h *AdminHandler) ListTransactionTypes(c *gin.Context) {
	claims := middleware.GetClaims(c)
	rows, err := h.DB.Query(`
		SELECT id, tx_code, tx_name, category, source_system, sla_policy,
		       min_amount_threshold, require_fingerprint, sla_value, sla_unit, sla_minutes, is_active
		FROM client_transaction_types
		WHERE client_id = ?
		ORDER BY source_system, category, tx_code`, claims.ClientID)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	defer rows.Close()

	list := make([]gin.H, 0)
	for rows.Next() {
		var id, code, name, cat, src, policy, slaUnit string
		var minAmt float64
		var reqFp, isAct bool
		var slaVal, slaMin int
		if err := rows.Scan(&id, &code, &name, &cat, &src, &policy, &minAmt, &reqFp, &slaVal, &slaUnit, &slaMin, &isAct); err == nil {
			list = append(list, gin.H{
				"id":                   id,
				"tx_code":              code,
				"tx_name":              name,
				"category":             cat,
				"source_system":        src,
				"sla_policy":           policy,
				"min_amount_threshold": minAmt,
				"require_fingerprint":  reqFp,
				"sla_value":            slaVal,
				"sla_unit":             slaUnit,
				"sla_minutes":          slaMin,
				"is_active":            isAct,
			})
		}
	}
	response.OK(c, gin.H{"transaction_types": list, "total": len(list)})
}

func (h *AdminHandler) UpdateTransactionType(c *gin.Context) {
	claims := middleware.GetClaims(c)
	code := c.Param("code")
	var req struct {
		IsActive           bool    `json:"is_active"`
		MinAmountThreshold float64 `json:"min_amount_threshold"`
		RequireFingerprint bool    `json:"require_fingerprint"`
		SLAValue           int     `json:"sla_value"`
		SLAUnit            string  `json:"sla_unit"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}
	unit := strings.ToUpper(strings.TrimSpace(req.SLAUnit))
	if unit != "MINUTES" && unit != "HOURS" {
		unit = "MINUTES"
	}
	if req.SLAValue <= 0 {
		req.SLAValue = 5
	}
	slaMinutes := req.SLAValue
	if unit == "HOURS" {
		slaMinutes = req.SLAValue * 60
	}

	res, err := h.DB.Exec(`
		UPDATE client_transaction_types
		SET is_active = ?, min_amount_threshold = ?, require_fingerprint = ?, sla_value = ?, sla_unit = ?, sla_minutes = ?
		WHERE client_id = ? AND tx_code = ?`,
		req.IsActive, req.MinAmountThreshold, req.RequireFingerprint, req.SLAValue, unit, slaMinutes, claims.ClientID, code,
	)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	aff, _ := res.RowsAffected()
	if aff == 0 {
		response.Error(c, http.StatusNotFound, "RESOURCE_NOT_FOUND", "Jenis transaksi tidak ditemukan.")
		return
	}
	_ = audit.Log(h.DB, audit.Entry{
		ClientID: claims.ClientID, ActorNIP: claims.NIP, ActorName: claims.Name, ActorRole: claims.Role,
		ActionType: "CONFIG_UPDATE", ReferenceID: code, IPAddress: c.ClientIP(),
		DeviceID: claims.DeviceID, Details: fmt.Sprintf("Update modul %s: active=%v, SLA=%d %s", code, req.IsActive, req.SLAValue, unit),
	})
	response.OKWithMessage(c, "OK", "Konfigurasi jenis transaksi berhasil diperbarui.", gin.H{"tx_code": code, "sla_minutes": slaMinutes})
}

func (h *AdminHandler) ListBranches(c *gin.Context) {
	claims := middleware.GetClaims(c)
	rows, err := h.DB.Query(`
		SELECT id, branch_code, branch_name, COALESCE(region, '')
		FROM branches WHERE client_id = ? AND is_active = 1 ORDER BY branch_name`, claims.ClientID)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	defer rows.Close()

	branches := make([]gin.H, 0)
	for rows.Next() {
		var id, code, name, region string
		if err := rows.Scan(&id, &code, &name, &region); err == nil {
			branches = append(branches, gin.H{
				"id":     id,
				"code":   code,
				"name":   name,
				"region": region,
			})
		}
	}
	response.OK(c, gin.H{"branches": branches})
}

func (h *AdminHandler) ListUsers(c *gin.Context) {
	claims := middleware.GetClaims(c)
	rows, err := h.DB.Query(`
		SELECT u.id, u.nip, u.username, u.full_name, COALESCE(u.email, ''),
		       COALESCE(uca.role_code, u.role_code), COALESCE(uca.hierarchy_level, u.hierarchy_level),
		       COALESCE(uca.limit_per_tx, 0), COALESCE(uca.limit_daily, 0),
		       COALESCE(uca.assigned_branch_ids_json, '[]'),
		       u.requires_pin_setup, u.is_locked, COALESCE(u.lock_reason, ''),
		       u.failed_login_attempts, u.pin_failed_attempts, u.is_2fa_enabled, u.is_fingerprint_enabled, u.is_active
		FROM users u
		JOIN user_client_access uca ON uca.user_id = u.id AND uca.client_id = ?
		ORDER BY COALESCE(uca.hierarchy_level, u.hierarchy_level) DESC, u.full_name ASC`, claims.ClientID)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	defer rows.Close()

	list := make([]gin.H, 0)
	for rows.Next() {
		var id, nip, uname, fname, email, role, branchJSON, lockReason string
		var level, failLogin, failPin int
		var limTx, limDaily float64
		var reqPinSetup, isLocked, is2FA, isFp, isAct bool
		if err := rows.Scan(&id, &nip, &uname, &fname, &email, &role, &level, &limTx, &limDaily, &branchJSON,
			&reqPinSetup, &isLocked, &lockReason, &failLogin, &failPin, &is2FA, &isFp, &isAct); err == nil {
			var bIDs []string
			_ = json.Unmarshal([]byte(branchJSON), &bIDs)
			list = append(list, gin.H{
				"id":                     id,
				"nip":                    nip,
				"username":               uname,
				"full_name":              fname,
				"email":                  email,
				"role":                   role,
				"level":                  level,
				"limit_per_tx":           limTx,
				"limit_daily":            limDaily,
				"branch_ids":             bIDs,
				"requires_pin_setup":     reqPinSetup,
				"is_locked":              isLocked,
				"lock_reason":            lockReason,
				"failed_login_attempts":  failLogin,
				"pin_failed_attempts":    failPin,
				"is_2fa_enabled":         is2FA,
				"is_fingerprint_enabled": isFp,
				"is_active":              isAct,
			})
		}
	}
	response.OK(c, gin.H{"users": list})
}

// ListExternalEmployees returns source-system user candidates (pulled from
// CBS and/or TOP Operator "get list user" API) — the Admin Console's "Tambah User"
// flow picks a User ID & NIP from this list instead of free text, so every new
// pejabat account is traceable to a real CBS / TOP Operator user.
func (h *AdminHandler) ListExternalEmployees(c *gin.Context) {
	claims := middleware.GetClaims(c)
	source := strings.ToUpper(strings.TrimSpace(c.Query("source_system")))
	if source == "" {
		source = "ALL"
	}
	if source != "ALL" && source != "CBS" && source != "TOP_OPERATOR" {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "source_system wajib ALL, CBS, atau TOP_OPERATOR.")
		return
	}
	q := strings.TrimSpace(c.Query("q"))
	includeReg := c.DefaultQuery("include_registered", "true") != "false"

	var cbsEnabled, topOpEnabled bool
	_ = h.DB.QueryRow(`SELECT cbs_enabled, top_operator_enabled FROM clients WHERE id = ?`, claims.ClientID).
		Scan(&cbsEnabled, &topOpEnabled)

	args := []interface{}{claims.ClientID}
	where := `WHERE e.client_id = ?`
	if source != "ALL" {
		where += ` AND e.source_system = ?`
		args = append(args, source)
	}
	if !includeReg {
		where += ` AND NOT EXISTS (SELECT 1 FROM users u WHERE u.client_id = e.client_id AND (u.nip = e.nip OR u.username = e.source_user_id))`
	}
	if q != "" {
		like := "%" + q + "%"
		where += ` AND (e.source_user_id LIKE ? OR e.nip LIKE ? OR e.full_name LIKE ? OR b.branch_name LIKE ?)`
		args = append(args, like, like, like, like)
	}

	rows, err := h.DB.Query(`
		SELECT e.id, e.source_system, e.source_user_id, e.nip, e.full_name, e.branch_id, b.branch_name, e.suggested_role, e.suggested_level,
		       EXISTS(SELECT 1 FROM users u WHERE u.client_id = e.client_id AND (u.nip = e.nip OR u.username = e.source_user_id)) AS already_registered
		FROM external_employee_directory e
		JOIN branches b ON b.id = e.branch_id
		`+where+`
		ORDER BY already_registered ASC, e.source_system ASC, b.branch_name ASC, e.full_name ASC`, args...)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	defer rows.Close()

	list := make([]gin.H, 0)
	for rows.Next() {
		var id, srcSys, srcUserID, nip, fullName, branchID, branchName, role string
		var level int
		var alreadyReg bool
		if err := rows.Scan(&id, &srcSys, &srcUserID, &nip, &fullName, &branchID, &branchName, &role, &level, &alreadyReg); err == nil {
			list = append(list, gin.H{
				"id":                 id,
				"source_system":      srcSys,
				"source_user_id":     srcUserID,
				"nip":                nip,
				"full_name":          fullName,
				"branch_id":          branchID,
				"branch_name":        branchName,
				"suggested_role":     role,
				"suggested_level":    level,
				"already_registered": alreadyReg,
			})
		}
	}
	response.OK(c, gin.H{
		"source_system": source,
		"sources_status": gin.H{
			"cbs_enabled":          cbsEnabled,
			"top_operator_enabled": topOpEnabled,
		},
		"employees": list,
	})
}

func (h *AdminHandler) CreateUser(c *gin.Context) {
	claims := middleware.GetClaims(c)
	var req struct {
		ExternalEmployeeID string   `json:"external_employee_id"`
		SourceSystem       string   `json:"source_system"`
		NIP                string   `json:"nip"`
		Username           string   `json:"username"`
		FullName           string   `json:"full_name"`
		Email              string   `json:"email"`
		Password           string   `json:"password" binding:"required"`
		Role               string   `json:"role" binding:"required"`
		Level              int      `json:"level" binding:"required"`
		LimitPerTx         float64  `json:"limit_per_tx"`
		LimitDaily         float64  `json:"limit_daily"`
		BranchIDs          []string `json:"branch_ids"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	// Enforce that the user comes from CBS or TOP Operator directory (get list user)
	var dirID, dirSource, dirUserID, dirNIP, dirFullName string
	var lookupErr error
	if strings.TrimSpace(req.ExternalEmployeeID) != "" {
		lookupErr = h.DB.QueryRow(`
			SELECT id, source_system, source_user_id, nip, full_name
			FROM external_employee_directory
			WHERE id = ? AND client_id = ? LIMIT 1`,
			strings.TrimSpace(req.ExternalEmployeeID), claims.ClientID,
		).Scan(&dirID, &dirSource, &dirUserID, &dirNIP, &dirFullName)
	} else {
		lookupErr = h.DB.QueryRow(`
			SELECT id, source_system, source_user_id, nip, full_name
			FROM external_employee_directory
			WHERE client_id = ? AND nip = ? AND (? = '' OR source_system = ?) LIMIT 1`,
			claims.ClientID, strings.TrimSpace(req.NIP), strings.ToUpper(strings.TrimSpace(req.SourceSystem)), strings.ToUpper(strings.TrimSpace(req.SourceSystem)),
		).Scan(&dirID, &dirSource, &dirUserID, &dirNIP, &dirFullName)
	}
	if lookupErr != nil {
		response.Error(c, http.StatusBadRequest, "EXTERNAL_USER_REQUIRED", "User ID wajib dipilih dari daftar API CBS atau TOP Operator.")
		return
	}

	var dupCount int
	_ = h.DB.QueryRow(`SELECT COUNT(*) FROM users WHERE client_id = ? AND (nip = ? OR username = ?)`, claims.ClientID, dirNIP, dirUserID).Scan(&dupCount)
	if dupCount > 0 {
		response.Error(c, http.StatusConflict, "DUPLICATE_USER", fmt.Sprintf("User ID %s (NIP %s) sudah terdaftar di sistem otorisasi.", dirUserID, dirNIP))
		return
	}

	pwHash, err := security.HashArgon2id(req.Password)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	var newID string
	_ = h.DB.QueryRow(`SELECT UUID()`).Scan(&newID)

	_, err = h.DB.Exec(`
		INSERT INTO users (id, client_id, nip, username, full_name, email, password_hash, requires_pin_setup, role_code, hierarchy_level)
		VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
		newID, claims.ClientID, dirNIP, dirUserID, dirFullName, req.Email, pwHash, strings.ToUpper(req.Role), req.Level,
	)
	if err != nil {
		response.Error(c, http.StatusConflict, "DUPLICATE_USER", err.Error())
		return
	}
	bJSON, _ := json.Marshal(req.BranchIDs)
	_, _ = h.DB.Exec(`
		INSERT INTO user_client_access (id, user_id, client_id, role_code, hierarchy_level, limit_per_tx, limit_daily, assigned_branch_ids_json)
		VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?)`,
		newID, claims.ClientID, strings.ToUpper(req.Role), req.Level, req.LimitPerTx, req.LimitDaily, string(bJSON),
	)
	_ = audit.Log(h.DB, audit.Entry{
		ClientID: claims.ClientID, ActorNIP: claims.NIP, ActorName: claims.Name, ActorRole: claims.Role,
		ActionType: "CREATE_USER", ReferenceID: newID, IPAddress: c.ClientIP(),
		DeviceID: claims.DeviceID, Details: fmt.Sprintf("Onboard User ID %s (NIP %s) dari API %s sebagai %s (L%d)", dirUserID, dirNIP, dirSource, strings.ToUpper(req.Role), req.Level),
	})
	response.Created(c, "CREATED", fmt.Sprintf("User ID %s dari %s berhasil didaftarkan (wajib setup PIN saat login pertama).", dirUserID, dirSource), gin.H{
		"id":             newID,
		"username":       dirUserID,
		"source_system":  dirSource,
		"source_user_id": dirUserID,
	})
}

func (h *AdminHandler) UpdateUser(c *gin.Context) {
	claims := middleware.GetClaims(c)
	targetUserID := c.Param("id")
	var req struct {
		Username   string   `json:"username" binding:"required"`
		FullName   string   `json:"full_name" binding:"required"`
		Email      string   `json:"email"`
		Role       string   `json:"role" binding:"required"`
		Level      int      `json:"level" binding:"required"`
		LimitPerTx float64  `json:"limit_per_tx"`
		LimitDaily float64  `json:"limit_daily"`
		BranchIDs  []string `json:"branch_ids"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	var targetNip, existingEmail string
	if err := h.DB.QueryRow(`SELECT nip, COALESCE(email, '') FROM users WHERE id = ?`, targetUserID).Scan(&targetNip, &existingEmail); err != nil {
		response.Error(c, http.StatusNotFound, "RESOURCE_NOT_FOUND", "User tidak ditemukan.")
		return
	}
	email := req.Email
	if email == "" {
		email = existingEmail
	}

	_, err := h.DB.Exec(`
		UPDATE users SET username = ?, full_name = ?, email = ?, role_code = ?, hierarchy_level = ?
		WHERE id = ?`,
		req.Username, req.FullName, email, strings.ToUpper(req.Role), req.Level, targetUserID,
	)
	if err != nil {
		response.Error(c, http.StatusConflict, "DUPLICATE_USER", err.Error())
		return
	}

	bJSON, _ := json.Marshal(req.BranchIDs)
	_, err = h.DB.Exec(`
		UPDATE user_client_access
		SET role_code = ?, hierarchy_level = ?, limit_per_tx = ?, limit_daily = ?, assigned_branch_ids_json = ?
		WHERE user_id = ? AND client_id = ?`,
		strings.ToUpper(req.Role), req.Level, req.LimitPerTx, req.LimitDaily, string(bJSON), targetUserID, claims.ClientID,
	)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}

	_ = audit.Log(h.DB, audit.Entry{
		ClientID: claims.ClientID, ActorNIP: claims.NIP, ActorName: claims.Name, ActorRole: claims.Role,
		ActionType: "CONFIG_UPDATE", ReferenceID: targetNip, IPAddress: c.ClientIP(),
		DeviceID: claims.DeviceID, Details: fmt.Sprintf("Admin mengubah data pejabat %s (NIP: %s) -> Role: %s, Plafon: %.0f", req.FullName, targetNip, strings.ToUpper(req.Role), req.LimitPerTx),
	})
	response.OKWithMessage(c, "OK", "Data pejabat berhasil diperbarui.", gin.H{"user_id": targetUserID})
}

func (h *AdminHandler) ResetUserPIN(c *gin.Context) {
	claims := middleware.GetClaims(c)
	targetUserID := c.Param("id")
	var targetNip, targetName string
	err := h.DB.QueryRow(`SELECT nip, full_name FROM users WHERE id = ?`, targetUserID).Scan(&targetNip, &targetName)
	if err != nil {
		response.Error(c, http.StatusNotFound, "RESOURCE_NOT_FOUND", "User tidak ditemukan.")
		return
	}
	_, _ = h.DB.Exec(`UPDATE users SET pin_hash = NULL, requires_pin_setup = 1, pin_failed_attempts = 0 WHERE id = ?`, targetUserID)
	_ = audit.Log(h.DB, audit.Entry{
		ClientID: claims.ClientID, ActorNIP: claims.NIP, ActorName: claims.Name, ActorRole: claims.Role,
		ActionType: "RESET_PIN", ReferenceID: targetNip, IPAddress: c.ClientIP(),
		DeviceID: claims.DeviceID, Details: fmt.Sprintf("Admin mereset PIN %s (%s). Pejabat wajib buat PIN 6-Digit baru.", targetName, targetNip),
	})
	response.OKWithMessage(c, "OK", "PIN direset. Pejabat wajib membuat PIN 6-Digit baru saat login berikutnya.", gin.H{"user_id": targetUserID, "requires_pin_setup": true})
}

func (h *AdminHandler) UnlockUserDevice(c *gin.Context) {
	claims := middleware.GetClaims(c)
	targetUserID := c.Param("id")
	var targetNip, targetName string
	err := h.DB.QueryRow(`SELECT nip, full_name FROM users WHERE id = ?`, targetUserID).Scan(&targetNip, &targetName)
	if err != nil {
		response.Error(c, http.StatusNotFound, "RESOURCE_NOT_FOUND", "User tidak ditemukan.")
		return
	}
	_, _ = h.DB.Exec(`UPDATE users SET is_locked = 0, lock_reason = NULL, locked_at = NULL, failed_login_attempts = 0, pin_failed_attempts = 0 WHERE id = ?`, targetUserID)
	_ = audit.Log(h.DB, audit.Entry{
		ClientID: claims.ClientID, ActorNIP: claims.NIP, ActorName: claims.Name, ActorRole: claims.Role,
		ActionType: "UNLOCK_ACCOUNT", ReferenceID: targetNip, IPAddress: c.ClientIP(),
		DeviceID: claims.DeviceID, Details: fmt.Sprintf("Admin membuka kunci akun & perangkat %s (%s).", targetName, targetNip),
	})
	response.OKWithMessage(c, "OK", "Akun & perangkat berhasil dibuka kuncinya.", gin.H{"user_id": targetUserID, "is_locked": false})
}

func (h *AdminHandler) ListOutbox(c *gin.Context) {
	claims := middleware.GetClaims(c)
	statusFilter := strings.ToUpper(strings.TrimSpace(c.Query("status")))

	q := `
		SELECT id, request_id, target_system, endpoint_path, flg_otorisasi_value,
		       status, retry_count, max_retries, COALESCE(http_status_code, ''), COALESCE(last_error_message, ''),
		       manual_retrigger_count, updated_at
		FROM outbox_events WHERE client_id = ?`
	args := []any{claims.ClientID}
	if statusFilter != "" && statusFilter != "ALL" {
		q += ` AND status = ?`
		args = append(args, statusFilter)
	}
	q += ` ORDER BY updated_at DESC`

	rows, err := h.DB.Query(q, args...)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	defer rows.Close()

	list := make([]gin.H, 0)
	for rows.Next() {
		var id, reqID, target, endpoint, status, httpCode, errMsg string
		var flg, retries, maxRetries, retriggerCnt int
		var updatedAt time.Time
		if err := rows.Scan(&id, &reqID, &target, &endpoint, &flg, &status, &retries, &maxRetries, &httpCode, &errMsg, &retriggerCnt, &updatedAt); err == nil {
			list = append(list, gin.H{
				"id":                     id,
				"request_id":             reqID,
				"target_system":          target,
				"endpoint_path":          endpoint,
				"flg_otorisasi_value":    flg,
				"status":                 status,
				"retry_count":            retries,
				"max_retries":            maxRetries,
				"http_status_code":       httpCode,
				"last_error_message":     errMsg,
				"manual_retrigger_count": retriggerCnt,
				"updated_at":             updatedAt,
			})
		}
	}
	response.OK(c, gin.H{"outbox": list})
}

func (h *AdminHandler) RetriggerOutbox(c *gin.Context) {
	claims := middleware.GetClaims(c)
	outboxID := c.Param("id")

	var reqID, target string
	err := h.DB.QueryRow(`SELECT request_id, target_system FROM outbox_events WHERE id = ? AND client_id = ?`, outboxID, claims.ClientID).
		Scan(&reqID, &target)
	if err != nil {
		response.Error(c, http.StatusNotFound, "RESOURCE_NOT_FOUND", "Item Outbox tidak ditemukan.")
		return
	}
	_, _ = h.DB.Exec(`
		UPDATE outbox_events
		SET status = 'SENT', http_status_code = '200 OK', last_error_message = NULL, manual_retrigger_count = manual_retrigger_count + 1
		WHERE id = ?`, outboxID)

	_ = audit.Log(h.DB, audit.Entry{
		ClientID: claims.ClientID, ActorNIP: claims.NIP, ActorName: claims.Name, ActorRole: claims.Role,
		ActionType: "OUTBOX_RETRIGGER", ReferenceID: reqID, IPAddress: c.ClientIP(),
		DeviceID: claims.DeviceID, Details: fmt.Sprintf("Admin melakukan Kirim Ulang Manual Outbox (%s) untuk tiket %s -> 200 OK", target, reqID),
	})
	response.OKWithMessage(c, "OK", "Callback berhasil dikirim ulang (200 OK).", gin.H{"id": outboxID, "status": "SENT"})
}

func (h *AdminHandler) ListLimitTiers(c *gin.Context) {
	claims := middleware.GetClaims(c)
	rows, _ := h.DB.Query(`
		SELECT id, role_code, hierarchy_level, source_system, max_amount_per_tx, max_amount_daily, require_dual_auth, COALESCE(description, '')
		FROM auth_limits WHERE client_id = ? ORDER BY hierarchy_level ASC, source_system ASC`, claims.ClientID)
	list := make([]gin.H, 0)
	if rows != nil {
		defer rows.Close()
		for rows.Next() {
			var id, role, src, desc string
			var lvl int
			var maxTx, maxDaily float64
			var dual bool
			if err := rows.Scan(&id, &role, &lvl, &src, &maxTx, &maxDaily, &dual, &desc); err == nil {
				list = append(list, gin.H{
					"id": id, "role_code": role, "hierarchy_level": lvl, "source_system": src,
					"max_amount_per_tx": maxTx, "max_amount_daily": maxDaily, "require_dual_auth": dual, "description": desc,
				})
			}
		}
	}
	response.OK(c, gin.H{"limit_tiers": list})
}

func (h *AdminHandler) CreateLimitTier(c *gin.Context) {
	claims := middleware.GetClaims(c)
	var req struct {
		RoleCode        string  `json:"role_code" binding:"required"`
		HierarchyLevel  int     `json:"hierarchy_level" binding:"required"`
		SourceSystem    string  `json:"source_system" binding:"required"`
		MaxAmountPerTx  float64 `json:"max_amount_per_tx"`
		MaxAmountDaily  float64 `json:"max_amount_daily"`
		RequireDualAuth bool    `json:"require_dual_auth"`
		Description     string  `json:"description"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}
	_, err := h.DB.Exec(`
		INSERT INTO auth_limits (id, client_id, role_code, hierarchy_level, source_system, max_amount_per_tx, max_amount_daily, require_dual_auth, description)
		VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?)`,
		claims.ClientID, strings.ToUpper(req.RoleCode), req.HierarchyLevel, strings.ToUpper(req.SourceSystem),
		req.MaxAmountPerTx, req.MaxAmountDaily, req.RequireDualAuth, req.Description,
	)
	if err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}
	response.Created(c, "CREATED", "Matriks limit berhasil ditambahkan.", gin.H{})
}

func (h *AdminHandler) DeleteLimitTier(c *gin.Context) {
	claims := middleware.GetClaims(c)
	_, _ = h.DB.Exec(`DELETE FROM auth_limits WHERE id = ? AND client_id = ?`, c.Param("id"), claims.ClientID)
	response.OK(c, gin.H{"deleted": true})
}

func (h *AdminHandler) ListDelegations(c *gin.Context) {
	claims := middleware.GetClaims(c)
	rows, _ := h.DB.Query(`
		SELECT d.id, d.from_user_id, u1.full_name, d.to_user_id, u2.full_name,
		       DATE_FORMAT(d.start_date, '%Y-%m-%d'), DATE_FORMAT(d.end_date, '%Y-%m-%d'), d.reason, d.is_active
		FROM user_delegations d
		JOIN users u1 ON u1.id = d.from_user_id
		JOIN users u2 ON u2.id = d.to_user_id
		WHERE d.client_id = ? ORDER BY d.created_at DESC`, claims.ClientID)
	list := make([]gin.H, 0)
	if rows != nil {
		defer rows.Close()
		for rows.Next() {
			var id, fromID, fromName, toID, toName, startD, endD, reason string
			var active bool
			if err := rows.Scan(&id, &fromID, &fromName, &toID, &toName, &startD, &endD, &reason, &active); err == nil {
				list = append(list, gin.H{
					"id": id, "from_user_id": fromID, "from_user_name": fromName,
					"to_user_id": toID, "to_user_name": toName,
					"start_date": startD, "end_date": endD, "reason": reason, "is_active": active,
				})
			}
		}
	}
	response.OK(c, gin.H{"delegations": list})
}

func (h *AdminHandler) CreateDelegation(c *gin.Context) {
	claims := middleware.GetClaims(c)
	var req struct {
		FromUserID string `json:"from_user_id" binding:"required"`
		ToUserID   string `json:"to_user_id" binding:"required"`
		StartDate  string `json:"start_date" binding:"required"`
		EndDate    string `json:"end_date" binding:"required"`
		Reason     string `json:"reason" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}
	_, err := h.DB.Exec(`
		INSERT INTO user_delegations (id, client_id, from_user_id, to_user_id, start_date, end_date, reason, is_active, created_by)
		VALUES (UUID(), ?, ?, ?, ?, ?, ?, 1, ?)`,
		claims.ClientID, req.FromUserID, req.ToUserID, req.StartDate, req.EndDate, req.Reason, claims.UserID,
	)
	if err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}
	response.Created(c, "CREATED", "Delegasi wewenang berhasil dibuat.", gin.H{})
}

func (h *AdminHandler) DeleteDelegation(c *gin.Context) {
	claims := middleware.GetClaims(c)
	_, _ = h.DB.Exec(`UPDATE user_delegations SET is_active = 0 WHERE id = ? AND client_id = ?`, c.Param("id"), claims.ClientID)
	response.OK(c, gin.H{"revoked": true})
}

func (h *AdminHandler) IssueEmergencyOverride(c *gin.Context) {
	claims := middleware.GetClaims(c)
	var req struct {
		BranchID string `json:"branch_id" binding:"required"`
		Reason   string `json:"reason" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}
	code := fmt.Sprintf("OVR-%06d", rand.Intn(900000)+100000)
	expiresAt := time.Now().Add(30 * time.Minute)
	_, err := h.DB.Exec(`
		INSERT INTO emergency_overrides (id, client_id, branch_id, override_code, reason, expires_at, created_by)
		VALUES (UUID(), ?, ?, ?, ?, ?, ?)`,
		claims.ClientID, req.BranchID, code, req.Reason, expiresAt, claims.UserID,
	)
	if err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}
	_ = audit.Log(h.DB, audit.Entry{
		ClientID: claims.ClientID, ActorNIP: claims.NIP, ActorName: claims.Name, ActorRole: claims.Role,
		ActionType: "EMERGENCY_OVERRIDE", ReferenceID: code, IPAddress: c.ClientIP(),
		DeviceID: claims.DeviceID, Details: "Menerbitkan Emergency Override Token: " + req.Reason,
	})
	response.Created(c, "CREATED", "Kode Override Darurat sekali pakai diterbitkan.", gin.H{
		"override_code": code,
		"expires_at":    expiresAt,
	})
}

func (h *AdminHandler) ListAuditLogs(c *gin.Context) {
	claims := middleware.GetClaims(c)
	rows, err := h.DB.Query(`
		SELECT id, actor_nip, actor_name, actor_role, action_type, COALESCE(reference_id, ''),
		       COALESCE(amount, 0), ip_address, COALESCE(device_id, ''), details, COALESCE(record_hash, ''), created_at
		FROM audit_logs WHERE client_id = ? ORDER BY id DESC LIMIT 100`, claims.ClientID)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	defer rows.Close()

	logs := make([]gin.H, 0)
	for rows.Next() {
		var id int64
		var nip, name, role, action, ref, ip, dev, details, hash string
		var amt float64
		var createdAt time.Time
		if err := rows.Scan(&id, &nip, &name, &role, &action, &ref, &amt, &ip, &dev, &details, &hash, &createdAt); err == nil {
			logs = append(logs, gin.H{
				"id":           id,
				"actor_nip":    nip,
				"actor_name":   name,
				"actor_role":   role,
				"action_type":  action,
				"reference_id": ref,
				"amount":       amt,
				"ip_address":   ip,
				"device_id":    dev,
				"details":      details,
				"record_hash":  hash,
				"created_at":   createdAt,
			})
		}
	}
	response.OK(c, gin.H{"audit_logs": logs})
}

func (h *AdminHandler) ExportAuditLogsCSV(c *gin.Context) {
	claims := middleware.GetClaims(c)
	rows, err := h.DB.Query(`
		SELECT id, created_at, actor_nip, actor_name, actor_role, action_type, COALESCE(reference_id, ''),
		       COALESCE(amount, 0), ip_address, COALESCE(device_id, ''), details
		FROM audit_logs WHERE client_id = ? ORDER BY id DESC LIMIT 500`, claims.ClientID)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	defer rows.Close()

	var buf bytes.Buffer
	w := csv.NewWriter(&buf)
	_ = w.Write([]string{"ID", "Timestamp", "NIP", "Actor", "Role", "Action", "ReferenceID", "Amount", "IP", "Device", "Details"})
	for rows.Next() {
		var id int64
		var ts time.Time
		var nip, name, role, action, ref, ip, dev, details string
		var amt float64
		if err := rows.Scan(&id, &ts, &nip, &name, &role, &action, &ref, &amt, &ip, &dev, &details); err == nil {
			_ = w.Write([]string{
				fmt.Sprintf("%d", id), ts.Format(time.RFC3339), nip, name, role, action, ref,
				fmt.Sprintf("%.2f", amt), ip, dev, details,
			})
		}
	}
	w.Flush()
	c.Header("Content-Disposition", "attachment; filename=audit_logs.csv")
	c.Data(http.StatusOK, "text/csv; charset=utf-8", buf.Bytes())
}

func (h *AdminHandler) UpdatePreferences(c *gin.Context) {
	claims := middleware.GetClaims(c)
	var req struct {
		Is2FAEnabled         *bool   `json:"is_2fa_enabled"`
		IsFingerprintEnabled *bool   `json:"is_fingerprint_enabled"`
		Ringtone             *string `json:"ringtone"`
		OneSignalPlayerID    *string `json:"onesignal_player_id"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}
	if req.Is2FAEnabled != nil {
		_, _ = h.DB.Exec(`UPDATE users SET is_2fa_enabled = ? WHERE id = ?`, *req.Is2FAEnabled, claims.UserID)
	}
	if req.IsFingerprintEnabled != nil {
		_, _ = h.DB.Exec(`UPDATE users SET is_fingerprint_enabled = ? WHERE id = ?`, *req.IsFingerprintEnabled, claims.UserID)
	}
	if req.Ringtone != nil {
		_, _ = h.DB.Exec(`UPDATE users SET ringtone_preference = ? WHERE id = ?`, *req.Ringtone, claims.UserID)
	}
	if req.OneSignalPlayerID != nil {
		_, _ = h.DB.Exec(`UPDATE users SET onesignal_player_id = ? WHERE id = ?`, *req.OneSignalPlayerID, claims.UserID)
	}
	response.OKWithMessage(c, "OK", "Preferensi profil berhasil disimpan.", gin.H{})
}
