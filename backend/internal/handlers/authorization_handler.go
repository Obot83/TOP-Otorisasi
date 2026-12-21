package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	"top-authorization-backend/internal/audit"
	"top-authorization-backend/internal/middleware"
	"top-authorization-backend/internal/response"
	"top-authorization-backend/internal/security"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type AuthorizationHandler struct {
	DB *sql.DB
}

func (h *AuthorizationHandler) ListRequests(c *gin.Context) {
	claims := middleware.GetClaims(c)
	statusFilter := strings.ToUpper(strings.TrimSpace(c.Query("status")))
	sourceFilter := strings.ToUpper(strings.TrimSpace(c.Query("source")))

	query := `
		SELECT ar.id, ar.external_ref_id, ar.source_system, ar.sla_policy,
		       COALESCE(ar.product_category, ''), COALESCE(ar.product_badge, ''),
		       ar.tx_code, ar.title, ar.customer_name, ar.account_number, ar.amount,
		       ar.maker_nip, ar.maker_name, ar.required_level, ar.target_final_level,
		       ar.is_escalated, ar.is_overdue, ar.require_dual_auth, ar.processed_via_web,
		       COALESCE(ar.web_decision, ''), ar.staging_stopped, ar.status,
		       COALESCE(ar.expired_note, ''), ar.sla_expires_at, ar.responded_at, ar.created_at,
		       b.id, b.branch_code, b.branch_name,
		       COALESCE(ad.reject_reason, ''), COALESCE(ad.auth_method, ''),
		       (SELECT status FROM outbox_events oe WHERE oe.request_id = ar.id ORDER BY oe.created_at DESC LIMIT 1) AS outbox_status
		FROM auth_requests ar
		JOIN branches b ON b.id = ar.branch_id
		LEFT JOIN auth_decisions ad ON ad.request_id = ar.id
		WHERE ar.client_id = ?`
	args := []any{claims.ClientID}

	switch statusFilter {
	case "QUEUE", "PENDING":
		query += ` AND ar.status IN ('PENDING', 'AWAITING_SECOND_APPROVER', 'EXPIRED')`
	case "AWAITING_SECOND_APPROVER":
		query += ` AND ar.status = 'AWAITING_SECOND_APPROVER'`
	case "EXPIRED":
		query += ` AND ar.status = 'EXPIRED'`
	case "HISTORY":
		query += ` AND ar.status IN ('APPROVED', 'REJECTED', 'EXPIRED', 'WEB_PROCESSED', 'CBS_SYNC_FAILED')`
	case "APPROVED", "REJECTED", "WEB_PROCESSED":
		query += ` AND ar.status = ?`
		args = append(args, statusFilter)
	}

	if sourceFilter == "CBS" || sourceFilter == "TOP_OPERATOR" {
		query += ` AND ar.source_system = ?`
		args = append(args, sourceFilter)
	}

	query += ` ORDER BY FIELD(ar.status, 'AWAITING_SECOND_APPROVER', 'PENDING', 'EXPIRED', 'APPROVED', 'REJECTED', 'WEB_PROCESSED'), ar.is_overdue DESC, ar.created_at DESC`

	rows, err := h.DB.Query(query, args...)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	defer rows.Close()

	items := make([]gin.H, 0)
	now := time.Now()
	for rows.Next() {
		var (
			id, extRef, source, slaPolicy, prodCat, prodBadge, txCode, title, custName, accNo string
			makerNip, makerName, webDec, status, expNote, bID, bCode, bName                  string
			rejectReason, decMethod                                                          string
			outboxStatus                                                                     sql.NullString
			amount                                                                           float64
			reqLevel, targetLevel                                                            int
			isEscalated, isOverdue, dualAuth, viaWeb, stagingStopped                         bool
			expiresAt, createdAt                                                             time.Time
			respondedAt                                                                      sql.NullTime
		)
		if err := rows.Scan(
			&id, &extRef, &source, &slaPolicy, &prodCat, &prodBadge,
			&txCode, &title, &custName, &accNo, &amount,
			&makerNip, &makerName, &reqLevel, &targetLevel,
			&isEscalated, &isOverdue, &dualAuth, &viaWeb,
			&webDec, &stagingStopped, &status,
			&expNote, &expiresAt, &respondedAt, &createdAt,
			&bID, &bCode, &bName,
			&rejectReason, &decMethod, &outboxStatus,
		); err != nil {
			continue
		}
		remSec := int(expiresAt.Sub(now).Seconds())
		var respTime any = nil
		if respondedAt.Valid {
			respTime = respondedAt.Time
		}
		items = append(items, gin.H{
			"id":                 id,
			"external_ref_id":    extRef,
			"source_system":      source,
			"sla_policy":         slaPolicy,
			"product_category":   prodCat,
			"product_badge":      prodBadge,
			"transaction_code":   txCode,
			"title":              title,
			"customer_name":      custName,
			"account_number":     accNo,
			"amount":             amount,
			"maker_nip":          makerNip,
			"maker_name":         makerName,
			"required_level":     reqLevel,
			"target_final_level": targetLevel,
			"is_escalated":       isEscalated,
			"is_overdue":         isOverdue,
			"require_dual_auth":  dualAuth,
			"processed_via_web":  viaWeb,
			"web_decision":       webDec,
			"staging_stopped":    stagingStopped,
			"status":             status,
			"expired_note":       expNote,
			"sla_expires_at":     expiresAt,
			"remaining_seconds":  remSec,
			"responded_at":       respTime,
			"created_at":         createdAt,
			"branch":             gin.H{"id": bID, "code": bCode, "name": bName},
			"reject_reason":      rejectReason,
			"decision_method":    decMethod,
			"outbox_status":      outboxStatus.String,
		})
	}
	response.OK(c, gin.H{"requests": items, "total": len(items)})
}

func (h *AuthorizationHandler) GetRequestDetail(c *gin.Context) {
	claims := middleware.GetClaims(c)
	reqID := c.Param("id")

	var (
		id, extRef, source, slaPolicy, prodCat, prodBadge, txCode, title, custName, accNo string
		desc, makerNip, makerName, webDec, status, expNote, bID, bCode, bName             string
		amount                                                                            float64
		reqLevel, targetLevel                                                             int
		isEscalated, isOverdue, dualAuth, viaWeb, stagingStopped                          bool
		expiresAt, createdAt                                                              time.Time
		respondedAt, webProcAt                                                            sql.NullTime
	)
	err := h.DB.QueryRow(`
		SELECT ar.id, ar.external_ref_id, ar.source_system, ar.sla_policy,
		       COALESCE(ar.product_category, ''), COALESCE(ar.product_badge, ''),
		       ar.tx_code, ar.title, ar.customer_name, ar.account_number, ar.amount,
		       COALESCE(ar.description, ''), ar.maker_nip, ar.maker_name,
		       ar.required_level, ar.target_final_level,
		       ar.is_escalated, ar.is_overdue, ar.require_dual_auth, ar.processed_via_web,
		       COALESCE(ar.web_decision, ''), ar.web_processed_at, ar.staging_stopped, ar.status,
		       COALESCE(ar.expired_note, ''), ar.sla_expires_at, ar.responded_at, ar.created_at,
		       b.id, b.branch_code, b.branch_name
		FROM auth_requests ar
		JOIN branches b ON b.id = ar.branch_id
		WHERE ar.id = ? AND ar.client_id = ?`, reqID, claims.ClientID,
	).Scan(
		&id, &extRef, &source, &slaPolicy, &prodCat, &prodBadge,
		&txCode, &title, &custName, &accNo, &amount,
		&desc, &makerNip, &makerName, &reqLevel, &targetLevel,
		&isEscalated, &isOverdue, &dualAuth, &viaWeb,
		&webDec, &webProcAt, &stagingStopped, &status,
		&expNote, &expiresAt, &respondedAt, &createdAt,
		&bID, &bCode, &bName,
	)
	if err == sql.ErrNoRows {
		response.Error(c, http.StatusNotFound, "RESOURCE_NOT_FOUND", "Tiket otorisasi tidak ditemukan.")
		return
	}
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}

	// Credit Analysis
	var creditInfo any = nil
	var propAmt, recAmt, instAmt, rpcPct, ltvPct float64
	var tenor int
	var analystNotes string
	if err := h.DB.QueryRow(`
		SELECT proposed_amount, analyst_rec_amount, tenor_months, monthly_installment,
		       COALESCE(rpc_ratio_pct, 0), COALESCE(ltv_ratio_pct, 0), COALESCE(analyst_notes, '')
		FROM auth_request_credits WHERE request_id = ?`, id,
	).Scan(&propAmt, &recAmt, &tenor, &instAmt, &rpcPct, &ltvPct, &analystNotes); err == nil {
		creditInfo = gin.H{
			"proposed_amount":     propAmt,
			"analyst_rec_amount":  recAmt,
			"tenor_months":        tenor,
			"monthly_installment": instAmt,
			"rpc_ratio_pct":       rpcPct,
			"ltv_ratio_pct":       ltvPct,
			"analyst_notes":       analystNotes,
		}
	}

	// Steps (Dual Auth + Staging)
	stepRows, _ := h.DB.Query(`
		SELECT id, step_type, stage_level, approver_id, approver_nip, approver_name, auth_method, approved_at
		FROM auth_steps WHERE request_id = ? ORDER BY approved_at ASC`, id)
	var firstApprover any = nil
	stageHistory := make([]gin.H, 0)
	if stepRows != nil {
		defer stepRows.Close()
		for stepRows.Next() {
			var sID, sType, aID, aNip, aName, aMethod string
			var sLevel int
			var aAt time.Time
			if err := stepRows.Scan(&sID, &sType, &sLevel, &aID, &aNip, &aName, &aMethod, &aAt); err == nil {
				stepObj := gin.H{
					"id":           sID,
					"step_type":    sType,
					"stage_level":  sLevel,
					"user_id":      aID,
					"nip":          aNip,
					"name":         aName,
					"auth_method":  aMethod,
					"approved_at":  aAt,
				}
				if sType == "DUAL_AUTH_1" && firstApprover == nil {
					firstApprover = stepObj
				}
				stageHistory = append(stageHistory, stepObj)
			}
		}
	}

	// 4-Category Attachments
	catOrder := []struct{ code, label string }{
		{"IDENTITAS_KTP_KK", "Identitas: KTP/KK"},
		{"AGUNAN_SERTIFIKAT", "Agunan Sertifikat: SHM/SHGB"},
		{"HASIL_SLIK", "Hasil SLIK"},
		{"MEMO_PEMBIAYAAN", "Memo Pembiayaan"},
	}
	catMap := map[string][]gin.H{}
	attRows, _ := h.DB.Query(`
		SELECT id, doc_category, doc_label, file_name, mime_type, file_size_bytes, COALESCE(verification_summary, ''), is_verified
		FROM auth_request_attachments WHERE request_id = ? ORDER BY uploaded_at ASC`, id)
	if attRows != nil {
		defer attRows.Close()
		for attRows.Next() {
			var dID, dCat, dLabel, fName, mime, summary string
			var fSize int64
			var verified bool
			if err := attRows.Scan(&dID, &dCat, &dLabel, &fName, &mime, &fSize, &summary, &verified); err == nil {
				fileType := "PDF"
				if strings.HasPrefix(mime, "image/") {
					fileType = "IMAGE"
				}
				catMap[dCat] = append(catMap[dCat], gin.H{
					"doc_id":               dID,
					"label":                dLabel,
					"file_name":            fName,
					"file_type":            fileType,
					"mime_type":            mime,
					"file_size_bytes":      fSize,
					"verification_summary": summary,
					"verified":             verified,
				})
			}
		}
	}
	attachmentCategories := make([]gin.H, 0)
	for _, cat := range catOrder {
		items := catMap[cat.code]
		if items == nil {
			items = []gin.H{}
		}
		attachmentCategories = append(attachmentCategories, gin.H{
			"category_code": cat.code,
			"category":      cat.label,
			"items":         items,
		})
	}

	// Decision info
	var decisionInfo any = nil
	var decType, decMethod, decApproverName, decApproverNip, decRejectReason string
	var decAt time.Time
	if err := h.DB.QueryRow(`
		SELECT decision, auth_method, approver_name, approver_nip, COALESCE(reject_reason, ''), decided_at
		FROM auth_decisions WHERE request_id = ?`, id,
	).Scan(&decType, &decMethod, &decApproverName, &decApproverNip, &decRejectReason, &decAt); err == nil {
		decisionInfo = gin.H{
			"decision":      decType,
			"auth_method":   decMethod,
			"approver_name": decApproverName,
			"approver_nip":  decApproverNip,
			"reject_reason": decRejectReason,
			"decided_at":    decAt,
		}
	}

	dualStatusLabel := ""
	if dualAuth {
		if status == "AWAITING_SECOND_APPROVER" {
			dualStatusLabel = "Menunggu Approver ke-2"
		} else if status == "PENDING" {
			dualStatusLabel = "Memerlukan Dual Authorization (Approver 1 & 2)"
		} else {
			dualStatusLabel = "Dual Authorization Selesai"
		}
	}

	response.OK(c, gin.H{
		"id":               id,
		"external_ref_id":  extRef,
		"source_system":    source,
		"sla_policy":       slaPolicy,
		"product_category": prodCat,
		"product_badge":    prodBadge,
		"transaction_code": txCode,
		"title":            title,
		"description":      desc,
		"status":           status,
		"expired_note":     expNote,
		"branch":           gin.H{"id": bID, "code": bCode, "name": fmt.Sprintf("%s (%s)", bName, bCode)},
		"customer":         gin.H{"name": custName, "account_number": accNo},
		"amount":           amount,
		"maker":            gin.H{"nip": makerNip, "name": makerName},
		"sla": gin.H{
			"created_at":        createdAt,
			"expires_at":        expiresAt,
			"remaining_seconds": int(time.Until(expiresAt).Seconds()),
			"is_overdue":        isOverdue,
			"is_escalated":      isEscalated,
		},
		"dual_channel_sync": gin.H{
			"processed_via_web": viaWeb,
			"web_decision":      webDec,
			"read_only":         viaWeb,
		},
		"dual_authorization": gin.H{
			"required":       dualAuth,
			"status_label":   dualStatusLabel,
			"first_approver": firstApprover,
		},
		"staging": gin.H{
			"current_level":      reqLevel,
			"target_final_level": targetLevel,
			"staging_stopped":    stagingStopped,
			"stage_history":      stageHistory,
		},
		"credit_analysis":       creditInfo,
		"attachment_categories": attachmentCategories,
		"decision":              decisionInfo,
	})
}

func (h *AuthorizationHandler) GetAttachmentPreview(c *gin.Context) {
	claims := middleware.GetClaims(c)
	reqID := c.Param("id")
	docID := c.Param("doc_id")

	var docLabel, fileName, mimeType, summary, storageKey string
	var fileSize int64
	err := h.DB.QueryRow(`
		SELECT a.doc_label, a.file_name, a.mime_type, COALESCE(a.verification_summary, ''), a.storage_object_key, a.file_size_bytes
		FROM auth_request_attachments a
		JOIN auth_requests ar ON ar.id = a.request_id
		WHERE a.id = ? AND a.request_id = ? AND ar.client_id = ?`,
		docID, reqID, claims.ClientID,
	).Scan(&docLabel, &fileName, &mimeType, &summary, &storageKey, &fileSize)
	if err != nil {
		response.Error(c, http.StatusNotFound, "RESOURCE_NOT_FOUND", "Lampiran dokumen tidak ditemukan.")
		return
	}

	response.OK(c, gin.H{
		"doc_id":               docID,
		"doc_label":            docLabel,
		"file_name":            fileName,
		"mime_type":            mimeType,
		"file_size_bytes":      fileSize,
		"verification_summary": summary,
		"presigned_url":        fmt.Sprintf("https://vault-preview.operatorprima.local/%s?expires=300", storageKey),
		"expires_in_seconds":   300,
	})
}

func (h *AuthorizationHandler) ApproveRequest(c *gin.Context) {
	claims := middleware.GetClaims(c)
	reqID := c.Param("id")

	var req struct {
		AuthMethod           string `json:"auth_method" binding:"required"`
		PIN                  string `json:"pin"`
		BiometricAttestation string `json:"biometric_attestation"`
		DeviceID             string `json:"device_id"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "Metode autentikasi wajib dipilih.")
		return
	}
	method := strings.ToUpper(strings.TrimSpace(req.AuthMethod))
	if method != "FINGERPRINT" && method != "SECURITY_PIN" {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "Metode autentikasi harus FINGERPRINT atau SECURITY_PIN.")
		return
	}

	// Verify auth method (PIN brute-force 3x protection)
	if !h.verifyApproverCredential(c, claims, method, req.PIN, req.BiometricAttestation, req.DeviceID) {
		return
	}

	// Load ticket
	var (
		source, slaPolicy, makerNip, status string
		amount                              float64
		reqLevel, targetLevel               int
		dualAuth, viaWeb                    bool
		expiresAt                           time.Time
	)
	err := h.DB.QueryRow(`
		SELECT source_system, sla_policy, maker_nip, status, amount, required_level, target_final_level,
		       require_dual_auth, processed_via_web, sla_expires_at
		FROM auth_requests WHERE id = ? AND client_id = ?`,
		reqID, claims.ClientID,
	).Scan(&source, &slaPolicy, &makerNip, &status, &amount, &reqLevel, &targetLevel, &dualAuth, &viaWeb, &expiresAt)
	if err == sql.ErrNoRows {
		response.Error(c, http.StatusNotFound, "RESOURCE_NOT_FOUND", "Tiket otorisasi tidak ditemukan.")
		return
	}
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}

	// Anti Self-Approval
	if claims.NIP == makerNip {
		response.Error(c, http.StatusForbidden, "SELF_APPROVAL_FORBIDDEN", "Pelanggaran Anti Self-Approval: Maker tidak diperbolehkan menyetujui transaksinya sendiri.")
		return
	}
	if viaWeb || status == "WEB_PROCESSED" {
		response.Error(c, http.StatusConflict, "ALREADY_PROCESSED_VIA_WEB", "Tiket sudah diproses melalui Backoffice Web TOP Operator.")
		return
	}
	if status == "APPROVED" || status == "REJECTED" {
		response.Error(c, http.StatusConflict, "ALREADY_DECIDED", "Tiket sudah memiliki keputusan final: "+status)
		return
	}
	if source == "CBS" && (status == "EXPIRED" || time.Now().After(expiresAt)) {
		_, _ = h.DB.Exec(`UPDATE auth_requests SET status = 'EXPIRED', expired_note = 'Waktu tunggu habis, layar Teller dibuka untuk input ulang' WHERE id = ?`, reqID)
		_, _ = h.DB.Exec(`UPDATE flg_otorisasi SET otorisasi = 3, alasan_tolak = 'Waktu tunggu habis, layar Teller dibuka untuk input ulang', waktu_oto = NOW(3) WHERE CONCAT('CBS-FLG-', id_otorisasi) = (SELECT external_ref_id FROM auth_requests WHERE id = ?)`, reqID)
		response.Error(c, http.StatusConflict, "TICKET_EXPIRED_STRICT_CBS", "Waktu tunggu habis, layar Teller dibuka untuk input ulang.")
		return
	}

	// Check Role Hierarchy Level
	if claims.Level < reqLevel && claims.Role != "ADMIN" {
		response.Error(c, http.StatusForbidden, "INSUFFICIENT_LEVEL", fmt.Sprintf("Tiket memerlukan pejabat minimal Level %d.", reqLevel))
		return
	}

	// Dual Authorization check
	if dualAuth && status == "PENDING" {
		_, err = h.DB.Exec(`
			INSERT INTO auth_steps (id, request_id, step_type, stage_level, approver_id, approver_nip, approver_name, auth_method)
			VALUES (UUID(), ?, 'DUAL_AUTH_1', ?, ?, ?, ?, ?)`,
			reqID, claims.Level, claims.UserID, claims.NIP, claims.Name, method,
		)
		if err != nil {
			response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
			return
		}
		_, _ = h.DB.Exec(`UPDATE auth_requests SET status = 'AWAITING_SECOND_APPROVER' WHERE id = ?`, reqID)
		_ = audit.Log(h.DB, audit.Entry{
			ClientID: claims.ClientID, ActorNIP: claims.NIP, ActorName: claims.Name, ActorRole: claims.Role,
			ActionType: "APPROVE", ReferenceID: reqID, Amount: &amount, IPAddress: c.ClientIP(),
			DeviceID: req.DeviceID, Details: fmt.Sprintf("Dual Auth Tahap 1 disetujui via %s; menunggu Approver ke-2.", method),
		})
		response.OKWithMessage(c, "AWAITING_SECOND_APPROVER", "Persetujuan ke-1 tercatat. Menunggu Approver ke-2 (Four-Eyes Principle).", gin.H{
			"id":     reqID,
			"status": "AWAITING_SECOND_APPROVER",
		})
		return
	}

	if dualAuth && status == "AWAITING_SECOND_APPROVER" {
		var firstApproverID string
		_ = h.DB.QueryRow(`SELECT approver_id FROM auth_steps WHERE request_id = ? AND step_type = 'DUAL_AUTH_1' LIMIT 1`, reqID).Scan(&firstApproverID)
		if firstApproverID == claims.UserID {
			response.Error(c, http.StatusForbidden, "DUAL_AUTH_SAME_APPROVER", "Approver ke-2 harus pejabat berbeda dari Approver ke-1.")
			return
		}
		_, _ = h.DB.Exec(`
			INSERT INTO auth_steps (id, request_id, step_type, stage_level, approver_id, approver_nip, approver_name, auth_method)
			VALUES (UUID(), ?, 'DUAL_AUTH_2', ?, ?, ?, ?, ?)`,
			reqID, claims.Level, claims.UserID, claims.NIP, claims.Name, method,
		)
	}

	// Staging Check (L4 -> L5 -> L6)
	if reqLevel < targetLevel {
		nextLevel := reqLevel + 1
		_, _ = h.DB.Exec(`
			INSERT INTO auth_steps (id, request_id, step_type, stage_level, approver_id, approver_nip, approver_name, auth_method)
			VALUES (UUID(), ?, 'HIERARCHY_STAGE', ?, ?, ?, ?, ?)`,
			reqID, reqLevel, claims.UserID, claims.NIP, claims.Name, method,
		)
		_, _ = h.DB.Exec(`UPDATE auth_requests SET required_level = ?, is_escalated = 1, status = 'PENDING' WHERE id = ?`, nextLevel, reqID)
		_ = audit.Log(h.DB, audit.Entry{
			ClientID: claims.ClientID, ActorNIP: claims.NIP, ActorName: claims.Name, ActorRole: claims.Role,
			ActionType: "ESCALATE", ReferenceID: reqID, Amount: &amount, IPAddress: c.ClientIP(),
			DeviceID: req.DeviceID, Details: fmt.Sprintf("Disetujui Stage L%d via %s; diteruskan ke Stage L%d.", reqLevel, method, nextLevel),
		})
		response.OKWithMessage(c, "STAGE_ADVANCED", "Disetujui pada Stage ini & Diteruskan ke Level Berikutnya.", gin.H{
			"id":                  reqID,
			"status":              "PENDING",
			"next_required_level": nextLevel,
			"is_escalated":        true,
		})
		return
	}

	// Final Approval
	_, err = h.DB.Exec(`UPDATE auth_requests SET status = 'APPROVED', responded_at = NOW(3) WHERE id = ?`, reqID)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	_, _ = h.DB.Exec(`
		INSERT INTO auth_decisions (id, request_id, client_id, decision, auth_method, approver_id, approver_nip, approver_name, tee_signature_payload, device_id, ip_address)
		VALUES (UUID(), ?, ?, 'APPROVED', ?, ?, ?, ?, ?, ?, ?)`,
		reqID, claims.ClientID, method, claims.UserID, claims.NIP, claims.Name, req.BiometricAttestation, req.DeviceID, c.ClientIP(),
	)

	// Outbox Event & CBS flg_otorisasi write-back
	h.enqueueOutboxAndWriteBack(reqID, claims.ClientID, source, 1, claims.NIP, "")

	_ = audit.Log(h.DB, audit.Entry{
		ClientID: claims.ClientID, ActorNIP: claims.NIP, ActorName: claims.Name, ActorRole: claims.Role,
		ActionType: "APPROVE", ReferenceID: reqID, Amount: &amount, IPAddress: c.ClientIP(),
		DeviceID: req.DeviceID, Details: fmt.Sprintf("Disetujui Final via %s (flg_otorisasi=1)", method),
	})

	response.OKWithMessage(c, "APPROVED", "Transaksi berhasil disetujui (flg_otorisasi=1).", gin.H{
		"id":            reqID,
		"status":        "APPROVED",
		"flg_otorisasi": 1,
	})
}

func (h *AuthorizationHandler) RejectRequest(c *gin.Context) {
	claims := middleware.GetClaims(c)
	reqID := c.Param("id")

	var req struct {
		RejectReason string `json:"reject_reason" binding:"required"`
		AuthMethod   string `json:"auth_method" binding:"required"`
		PIN          string `json:"pin" binding:"required"`
		DeviceID     string `json:"device_id"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "Alasan penolakan dan Security PIN 6-Digit wajib diisi.")
		return
	}
	if strings.ToUpper(strings.TrimSpace(req.AuthMethod)) != "SECURITY_PIN" {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "Penolakan transaksi wajib menggunakan Security PIN 6-Digit (tanpa opsi Fingerprint).")
		return
	}
	reason := strings.TrimSpace(req.RejectReason)
	if len(reason) < 10 {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "Alasan penolakan wajib minimal 10 karakter.")
		return
	}

	if !h.verifyApproverCredential(c, claims, "SECURITY_PIN", req.PIN, "", req.DeviceID) {
		return
	}

	var source, makerNip, status string
	var amount float64
	var viaWeb bool
	err := h.DB.QueryRow(`SELECT source_system, maker_nip, status, amount, processed_via_web FROM auth_requests WHERE id = ? AND client_id = ?`,
		reqID, claims.ClientID,
	).Scan(&source, &makerNip, &status, &amount, &viaWeb)
	if err == sql.ErrNoRows {
		response.Error(c, http.StatusNotFound, "RESOURCE_NOT_FOUND", "Tiket otorisasi tidak ditemukan.")
		return
	}
	if claims.NIP == makerNip {
		response.Error(c, http.StatusForbidden, "SELF_APPROVAL_FORBIDDEN", "Pelanggaran Anti Self-Approval: Maker tidak diperbolehkan menolak transaksinya sendiri.")
		return
	}
	if viaWeb || status == "WEB_PROCESSED" {
		response.Error(c, http.StatusConflict, "ALREADY_PROCESSED_VIA_WEB", "Tiket sudah diproses melalui Backoffice Web TOP Operator.")
		return
	}
	if status == "APPROVED" || status == "REJECTED" {
		response.Error(c, http.StatusConflict, "ALREADY_DECIDED", "Tiket sudah memiliki keputusan final: "+status)
		return
	}

	_, err = h.DB.Exec(`UPDATE auth_requests SET status = 'REJECTED', staging_stopped = 1, responded_at = NOW(3) WHERE id = ?`, reqID)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	_, _ = h.DB.Exec(`
		INSERT INTO auth_decisions (id, request_id, client_id, decision, auth_method, approver_id, approver_nip, approver_name, reject_reason, device_id, ip_address)
		VALUES (UUID(), ?, ?, 'REJECTED', 'SECURITY_PIN', ?, ?, ?, ?, ?, ?)`,
		reqID, claims.ClientID, claims.UserID, claims.NIP, claims.Name, reason, req.DeviceID, c.ClientIP(),
	)

	h.enqueueOutboxAndWriteBack(reqID, claims.ClientID, source, 2, claims.NIP, reason)

	_ = audit.Log(h.DB, audit.Entry{
		ClientID: claims.ClientID, ActorNIP: claims.NIP, ActorName: claims.Name, ActorRole: claims.Role,
		ActionType: "REJECT", ReferenceID: reqID, Amount: &amount, IPAddress: c.ClientIP(),
		DeviceID: req.DeviceID, Details: "Ditolak via PIN: " + reason,
	})

	response.OKWithMessage(c, "REJECTED_STOP_STAGING", "Transaksi REJECTED (flg=2). Seluruh sisa jenjang dihentikan.", gin.H{
		"id":              reqID,
		"status":          "REJECTED",
		"flg_otorisasi":   2,
		"staging_stopped": true,
	})
}

func (h *AuthorizationHandler) verifyApproverCredential(c *gin.Context, claims *security.Claims, method, pin, bioAttest, deviceID string) bool {
	if method == "FINGERPRINT" {
		var isFpEnabled bool
		_ = h.DB.QueryRow(`SELECT is_fingerprint_enabled FROM users WHERE id = ?`, claims.UserID).Scan(&isFpEnabled)
		if !isFpEnabled {
			response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "Sidik jari belum diaktifkan pada profil Anda. Gunakan Security PIN 6-Digit.")
			return false
		}
		if strings.TrimSpace(bioAttest) == "" {
			response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "Token attestasi biometrik wajib disertakan.")
			return false
		}
		return true
	}

	// SECURITY_PIN verification with 3x brute-force lock
	var pinHash sql.NullString
	var pinFails int
	err := h.DB.QueryRow(`SELECT pin_hash, pin_failed_attempts FROM users WHERE id = ?`, claims.UserID).Scan(&pinHash, &pinFails)
	if err != nil || !pinHash.Valid {
		response.Error(c, http.StatusForbidden, "PIN_SETUP_REQUIRED", "Security PIN 6-Digit belum dibuat.")
		return false
	}

	if !security.VerifyArgon2id(pin, pinHash.String) {
		nextFails := pinFails + 1
		if nextFails >= 3 {
			reason := "Terkunci otomatis: 3x salah input Security PIN 6-Digit transaksi."
			_, _ = h.DB.Exec(`UPDATE users SET pin_failed_attempts = ?, is_locked = 1, lock_reason = ?, locked_at = NOW(3) WHERE id = ?`,
				nextFails, reason, claims.UserID)
			_ = audit.Log(h.DB, audit.Entry{
				ClientID: claims.ClientID, ActorNIP: claims.NIP, ActorName: claims.Name, ActorRole: claims.Role,
				ActionType: "ACCOUNT_LOCKED", ReferenceID: claims.NIP, IPAddress: c.ClientIP(),
				DeviceID: deviceID, Details: reason,
			})
			response.Error(c, http.StatusForbidden, "ACCOUNT_LOCKED_BRUTE_FORCE", reason)
			return false
		}
		_, _ = h.DB.Exec(`UPDATE users SET pin_failed_attempts = ? WHERE id = ?`, nextFails, claims.UserID)
		response.Error(c, http.StatusUnauthorized, "INVALID_PIN", "Security PIN 6-Digit salah.", gin.H{
			"remaining_attempts": 3 - nextFails,
		})
		return false
	}

	_, _ = h.DB.Exec(`UPDATE users SET pin_failed_attempts = 0 WHERE id = ?`, claims.UserID)
	return true
}

func (h *AuthorizationHandler) enqueueOutboxAndWriteBack(reqID, clientID, source string, flg int, approverNip, rejectReason string) {
	idempKey := uuid.New().String()
	endpoint := "/top-operator/callback/decision"
	if source == "CBS" {
		endpoint = "/cbs/flg_otorisasi/update"
		// Direct write-back to local flg_otorisasi bridge table if external_ref_id matches CBS-FLG-<id>
		var extRef string
		if err := h.DB.QueryRow(`SELECT external_ref_id FROM auth_requests WHERE id = ?`, reqID).Scan(&extRef); err == nil && strings.HasPrefix(extRef, "CBS-FLG-") {
			_, _ = h.DB.Exec(`UPDATE flg_otorisasi SET otorisasi = ?, user_approver = ?, alasan_tolak = ?, waktu_oto = NOW(3) WHERE CONCAT('CBS-FLG-', id_otorisasi) = ?`,
				flg, approverNip, nullableStr(rejectReason), extRef)
		}
	}
	payloadBytes, _ := json.Marshal(gin.H{
		"request_id":    reqID,
		"flg_otorisasi": flg,
		"approver_nip":  approverNip,
		"reject_reason": rejectReason,
	})
	_, _ = h.DB.Exec(`
		INSERT INTO outbox_events
			(id, client_id, request_id, idempotency_key, target_system, endpoint_path, flg_otorisasi_value, payload_json, status, retry_count, max_retries, http_status_code)
		VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, 'SENT', 0, 3, '200 OK')`,
		clientID, reqID, idempKey, source, endpoint, flg, string(payloadBytes),
	)
}

func nullableStr(s string) any {
	if s == "" {
		return nil
	}
	return s
}
