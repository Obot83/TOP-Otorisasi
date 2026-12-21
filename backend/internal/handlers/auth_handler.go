package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strings"
	"time"

	"top-authorization-backend/internal/audit"
	"top-authorization-backend/internal/middleware"
	"top-authorization-backend/internal/response"
	"top-authorization-backend/internal/security"

	"github.com/gin-gonic/gin"
)

type AuthHandler struct {
	DB        *sql.DB
	JWTSecret string
}

func (h *AuthHandler) BindCompany(c *gin.Context) {
	var req struct {
		CompanyID string `json:"company_id" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "Company ID wajib diisi.")
		return
	}
	code := strings.ToUpper(strings.TrimSpace(req.CompanyID))

	var id, companyID, name, shortName, eodTime string
	var cbsEnabled, topOpEnabled, isActive bool
	err := h.DB.QueryRow(`
		SELECT id, company_id, name, short_name, is_cbs_enabled, is_top_operator_enabled, TIME_FORMAT(eod_reminder_time, '%H:%i'), is_active
		FROM clients WHERE UPPER(company_id) = ? LIMIT 1`, code,
	).Scan(&id, &companyID, &name, &shortName, &cbsEnabled, &topOpEnabled, &eodTime, &isActive)
	if err == sql.ErrNoRows || !isActive {
		response.Error(c, http.StatusNotFound, "RESOURCE_NOT_FOUND", "Company ID tidak ditemukan atau lisensi tenant tidak aktif.")
		return
	}
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}

	rows, err := h.DB.Query(`SELECT id, branch_code, branch_name, COALESCE(region, '') FROM branches WHERE client_id = ? AND is_active = 1 ORDER BY branch_name`, id)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	defer rows.Close()

	branches := make([]gin.H, 0)
	for rows.Next() {
		var bID, bCode, bName, region string
		if err := rows.Scan(&bID, &bCode, &bName, &region); err == nil {
			branches = append(branches, gin.H{
				"id":     bID,
				"code":   bCode,
				"name":   bName,
				"region": region,
			})
		}
	}

	response.OK(c, gin.H{
		"tenant": gin.H{
			"id":                      id,
			"company_id":              companyID,
			"name":                    name,
			"short_name":              shortName,
			"is_cbs_enabled":          cbsEnabled,
			"is_top_operator_enabled": topOpEnabled,
			"eod_reminder_time":       eodTime,
		},
		"branches": branches,
	})
}

func (h *AuthHandler) Login(c *gin.Context) {
	var req struct {
		CompanyID string `json:"company_id" binding:"required"`
		Username  string `json:"username" binding:"required"`
		Password  string `json:"password" binding:"required"`
		DeviceID  string `json:"device_id"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "Company ID, username/NIP, dan password wajib diisi.")
		return
	}

	companyCode := strings.ToUpper(strings.TrimSpace(req.CompanyID))
	ident := strings.TrimSpace(req.Username)
	deviceID := req.DeviceID
	if deviceID == "" {
		deviceID = c.GetHeader("X-Device-ID")
	}
	if deviceID == "" {
		deviceID = "web-mobile-client"
	}

	var clientID, companyID, clientName string
	err := h.DB.QueryRow(`SELECT id, company_id, name FROM clients WHERE UPPER(company_id) = ? AND is_active = 1`, companyCode).
		Scan(&clientID, &companyID, &clientName)
	if err != nil {
		response.Error(c, http.StatusNotFound, "RESOURCE_NOT_FOUND", "Company ID tidak ditemukan.")
		return
	}

	// Find user who has access to this tenant (via home client_id or user_client_access)
	var (
		userID, nip, username, fullName, pwHash, roleCode, ringtone string
		requiresPinSetup, is2FA, isFingerprint, isLocked, isActive  bool
		level, failedAttempts                                       int
		lockReason                                                  sql.NullString
	)
	err = h.DB.QueryRow(`
		SELECT u.id, u.nip, u.username, u.full_name, u.password_hash, u.requires_pin_setup,
		       COALESCE(uca.role_code, u.role_code), COALESCE(uca.hierarchy_level, u.hierarchy_level),
		       u.is_2fa_enabled, u.is_fingerprint_enabled, u.ringtone_preference,
		       u.failed_login_attempts, u.is_locked, u.lock_reason, u.is_active
		FROM users u
		LEFT JOIN user_client_access uca ON uca.user_id = u.id AND uca.client_id = ? AND uca.is_active = 1
		WHERE (u.client_id = ? OR uca.id IS NOT NULL)
		  AND (LOWER(u.username) = LOWER(?) OR u.nip = ?)
		LIMIT 1`,
		clientID, clientID, ident, ident,
	).Scan(
		&userID, &nip, &username, &fullName, &pwHash, &requiresPinSetup,
		&roleCode, &level, &is2FA, &isFingerprint, &ringtone,
		&failedAttempts, &isLocked, &lockReason, &isActive,
	)
	if err == sql.ErrNoRows || !isActive {
		response.Error(c, http.StatusUnauthorized, "UNAUTHORIZED", "Username/NIP atau kata sandi salah.")
		return
	}
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}

	if isLocked {
		msg := "Akun & perangkat terkunci. Hubungi Administrator."
		if lockReason.Valid && lockReason.String != "" {
			msg = lockReason.String
		}
		response.Error(c, http.StatusForbidden, "ACCOUNT_LOCKED_BRUTE_FORCE", msg)
		return
	}

	if !security.VerifyArgon2id(req.Password, pwHash) {
		nextFails := failedAttempts + 1
		if nextFails >= 5 {
			reason := "Terkunci otomatis: 5x gagal login kata sandi berturut-turut."
			_, _ = h.DB.Exec(`UPDATE users SET failed_login_attempts = ?, is_locked = 1, lock_reason = ?, locked_at = NOW(3) WHERE id = ?`,
				nextFails, reason, userID)
			_ = audit.Log(h.DB, audit.Entry{
				ClientID: clientID, ActorNIP: nip, ActorName: fullName, ActorRole: roleCode,
				ActionType: "ACCOUNT_LOCKED", ReferenceID: nip, IPAddress: c.ClientIP(),
				DeviceID: deviceID, Details: reason,
			})
			response.Error(c, http.StatusForbidden, "ACCOUNT_LOCKED_BRUTE_FORCE", reason)
			return
		}
		_, _ = h.DB.Exec(`UPDATE users SET failed_login_attempts = ? WHERE id = ?`, nextFails, userID)
		response.Error(c, http.StatusUnauthorized, "UNAUTHORIZED", "Kata sandi salah.", gin.H{
			"remaining_attempts": 5 - nextFails,
		})
		return
	}

	// Reset failed_login_attempts and bind device
	_, _ = h.DB.Exec(`UPDATE users SET failed_login_attempts = 0, bound_device_id = ? WHERE id = ?`, deviceID, userID)

	if is2FA {
		// Issue short-lived pre-auth token or return requires_2fa=true with pending user info
		tempToken, _ := security.GenerateJWT(h.JWTSecret, security.Claims{
			UserID: userID, NIP: nip, Name: fullName, ClientID: clientID, CompanyID: companyID,
			Role: roleCode, Level: level, DeviceID: deviceID, RequiresPinSetup: requiresPinSetup,
		}, 10*time.Minute)

		response.OK(c, gin.H{
			"requires_2fa":       true,
			"requires_pin_setup": requiresPinSetup,
			"otp_challenge_id":   tempToken,
			"demo_otp_hint":      "123456",
		})
		return
	}

	payload, err := h.buildAuthSuccessPayload(userID, nip, fullName, clientID, companyID, roleCode, level, deviceID, requiresPinSetup, is2FA, isFingerprint, ringtone)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	response.OK(c, payload)
}

func (h *AuthHandler) VerifyOTP(c *gin.Context) {
	var req struct {
		OTPChallengeID string `json:"otp_challenge_id" binding:"required"`
		OTPCode        string `json:"otp_code" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "OTP challenge dan kode OTP wajib diisi.")
		return
	}
	claims, err := security.ParseJWT(h.JWTSecret, req.OTPChallengeID)
	if err != nil {
		response.Error(c, http.StatusUnauthorized, "TOKEN_EXPIRED", "Sesi OTP habis. Silakan login ulang.")
		return
	}
	if strings.TrimSpace(req.OTPCode) != "123456" {
		response.Error(c, http.StatusUnauthorized, "INVALID_OTP", "Kode OTP 6-digit salah. (Demo OTP: 123456)")
		return
	}

	var is2FA, isFingerprint, requiresPinSetup bool
	var ringtone string
	err = h.DB.QueryRow(`SELECT is_2fa_enabled, is_fingerprint_enabled, requires_pin_setup, ringtone_preference FROM users WHERE id = ?`, claims.UserID).
		Scan(&is2FA, &isFingerprint, &requiresPinSetup, &ringtone)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}

	payload, err := h.buildAuthSuccessPayload(claims.UserID, claims.NIP, claims.Name, claims.ClientID, claims.CompanyID, claims.Role, claims.Level, claims.DeviceID, requiresPinSetup, is2FA, isFingerprint, ringtone)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	response.OK(c, payload)
}

func (h *AuthHandler) ResendOTP(c *gin.Context) {
	response.OKWithMessage(c, "OK", "Kode OTP 6-digit baru telah dikirim (Demo: 123456).", gin.H{
		"cooldown_seconds": 30,
	})
}

func (h *AuthHandler) SetupPIN(c *gin.Context) {
	claims := middleware.GetClaims(c)
	var req struct {
		NewPIN     string `json:"new_pin" binding:"required"`
		ConfirmPIN string `json:"confirm_pin" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "PIN baru dan konfirmasi PIN wajib diisi.")
		return
	}
	if len(req.NewPIN) != 6 || req.NewPIN != req.ConfirmPIN {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "PIN harus tepat 6 digit dan cocok dengan konfirmasi.")
		return
	}
	for _, ch := range req.NewPIN {
		if ch < '0' || ch > '9' {
			response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "PIN hanya boleh berisi angka 0-9.")
			return
		}
	}

	pinHash, err := security.HashArgon2id(req.NewPIN)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}

	_, err = h.DB.Exec(`UPDATE users SET pin_hash = ?, requires_pin_setup = 0, pin_failed_attempts = 0 WHERE id = ?`, pinHash, claims.UserID)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}

	token, err := security.GenerateJWT(h.JWTSecret, security.Claims{
		UserID: claims.UserID, NIP: claims.NIP, Name: claims.Name,
		ClientID: claims.ClientID, CompanyID: claims.CompanyID,
		Role: claims.Role, Level: claims.Level, DeviceID: claims.DeviceID,
		RequiresPinSetup: false,
	}, 8*time.Hour)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}

	response.OKWithMessage(c, "OK", "Security PIN Transaksi 6-Digit berhasil disimpan.", gin.H{
		"access_token":       token,
		"requires_pin_setup": false,
	})
}

func (h *AuthHandler) SwitchTenant(c *gin.Context) {
	claims := middleware.GetClaims(c)
	var req struct {
		CompanyID string `json:"company_id" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "Company ID tujuan wajib diisi.")
		return
	}

	var targetClientID, targetCompanyID, roleCode string
	var level int
	err := h.DB.QueryRow(`
		SELECT c.id, c.company_id, uca.role_code, uca.hierarchy_level
		FROM user_client_access uca
		JOIN clients c ON c.id = uca.client_id
		WHERE uca.user_id = ? AND UPPER(c.company_id) = UPPER(?) AND uca.is_active = 1 AND c.is_active = 1
		LIMIT 1`, claims.UserID, req.CompanyID,
	).Scan(&targetClientID, &targetCompanyID, &roleCode, &level)
	if err != nil {
		response.Error(c, http.StatusForbidden, "FORBIDDEN", "Akun Anda tidak memiliki akses ke tenant "+req.CompanyID)
		return
	}

	var is2FA, isFingerprint, requiresPinSetup bool
	var ringtone string
	_ = h.DB.QueryRow(`SELECT is_2fa_enabled, is_fingerprint_enabled, requires_pin_setup, ringtone_preference FROM users WHERE id = ?`, claims.UserID).
		Scan(&is2FA, &isFingerprint, &requiresPinSetup, &ringtone)

	payload, err := h.buildAuthSuccessPayload(claims.UserID, claims.NIP, claims.Name, targetClientID, targetCompanyID, roleCode, level, claims.DeviceID, requiresPinSetup, is2FA, isFingerprint, ringtone)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	response.OK(c, payload)
}

func (h *AuthHandler) Logout(c *gin.Context) {
	claims := middleware.GetClaims(c)
	var req struct {
		UnbindDevice bool `json:"unbind_device"`
	}
	_ = c.ShouldBindJSON(&req)
	if req.UnbindDevice && claims != nil {
		_, _ = h.DB.Exec(`UPDATE users SET bound_device_id = NULL WHERE id = ?`, claims.UserID)
	}
	response.OKWithMessage(c, "OK", "Berhasil keluar dari sesi.", gin.H{"unbound": req.UnbindDevice})
}

func (h *AuthHandler) buildAuthSuccessPayload(
	userID, nip, fullName, clientID, companyID, roleCode string,
	level int, deviceID string, requiresPinSetup, is2FA, isFingerprint bool, ringtone string,
) (gin.H, error) {
	accessToken, err := security.GenerateJWT(h.JWTSecret, security.Claims{
		UserID: userID, NIP: nip, Name: fullName, ClientID: clientID, CompanyID: companyID,
		Role: roleCode, Level: level, DeviceID: deviceID, RequiresPinSetup: requiresPinSetup,
	}, 8*time.Hour)
	if err != nil {
		return nil, err
	}

	var limitTx, limitDaily float64
	var branchJSON string
	_ = h.DB.QueryRow(`SELECT limit_per_tx, limit_daily, assigned_branch_ids_json FROM user_client_access WHERE user_id = ? AND client_id = ?`,
		userID, clientID,
	).Scan(&limitTx, &limitDaily, &branchJSON)

	var branchIDs []string
	_ = json.Unmarshal([]byte(branchJSON), &branchIDs)

	// Accessible tenants
	rows, err := h.DB.Query(`
		SELECT c.id, c.company_id, c.name, c.short_name, c.is_cbs_enabled, c.is_top_operator_enabled, TIME_FORMAT(c.eod_reminder_time, '%H:%i')
		FROM user_client_access uca
		JOIN clients c ON c.id = uca.client_id
		WHERE uca.user_id = ? AND uca.is_active = 1 AND c.is_active = 1
		ORDER BY c.company_id`, userID)
	tenants := make([]gin.H, 0)
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var tID, tCode, tName, tShort, tEod string
			var tCbs, tTop bool
			if err := rows.Scan(&tID, &tCode, &tName, &tShort, &tCbs, &tTop, &tEod); err == nil {
				tenants = append(tenants, gin.H{
					"id":                      tID,
					"company_id":              tCode,
					"name":                    tName,
					"short_name":              tShort,
					"is_cbs_enabled":          tCbs,
					"is_top_operator_enabled": tTop,
					"eod_reminder_time":       tEod,
				})
			}
		}
	}

	// Active tenant details
	var activeTenant gin.H
	for _, t := range tenants {
		if t["id"] == clientID {
			activeTenant = t
			break
		}
	}

	return gin.H{
		"access_token":       accessToken,
		"expires_in":         28800,
		"requires_2fa":       false,
		"requires_pin_setup": requiresPinSetup,
		"active_tenant":      activeTenant,
		"user": gin.H{
			"id":                     userID,
			"nip":                    nip,
			"name":                   fullName,
			"role":                   roleCode,
			"level":                  level,
			"is_2fa_enabled":         is2FA,
			"is_fingerprint_enabled": isFingerprint,
			"ringtone":               ringtone,
			"limit_per_tx":           limitTx,
			"limit_daily":            limitDaily,
			"branch_ids":             branchIDs,
			"accessible_tenants":     tenants,
		},
	}, nil
}
