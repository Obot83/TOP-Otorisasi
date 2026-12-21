package handlers

import (
	"database/sql"
	"fmt"
	"net/http"
	"strings"
	"time"

	"top-authorization-backend/internal/response"

	"github.com/gin-gonic/gin"
)

type IntegrationHandler struct {
	DB *sql.DB
}

func (h *IntegrationHandler) IngestRequest(c *gin.Context) {
	var req struct {
		CompanyID       string  `json:"company_id" binding:"required"`
		BranchCode      string  `json:"branch_code" binding:"required"`
		ExternalRefID   string  `json:"external_ref_id" binding:"required"`
		SourceSystem    string  `json:"source_system" binding:"required"`
		TxCode          string  `json:"tx_code" binding:"required"`
		Title           string  `json:"title" binding:"required"`
		CustomerName    string  `json:"customer_name" binding:"required"`
		AccountNumber   string  `json:"account_number" binding:"required"`
		Amount          float64 `json:"amount" binding:"required"`
		Description     string  `json:"description"`
		MakerNIP        string  `json:"maker_nip" binding:"required"`
		MakerName       string  `json:"maker_name" binding:"required"`
		RequiredLevel   int     `json:"required_level"`
		TargetFinalLvl  int     `json:"target_final_level"`
		RequireDualAuth bool    `json:"require_dual_auth"`
		ProductCategory string  `json:"product_category"`
		ProductBadge    string  `json:"product_badge"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	var clientID, branchID string
	if err := h.DB.QueryRow(`SELECT id FROM clients WHERE UPPER(company_id) = UPPER(?)`, req.CompanyID).Scan(&clientID); err != nil {
		response.Error(c, http.StatusNotFound, "RESOURCE_NOT_FOUND", "Tenant tidak ditemukan.")
		return
	}
	if err := h.DB.QueryRow(`SELECT id FROM branches WHERE client_id = ? AND branch_code = ?`, clientID, req.BranchCode).Scan(&branchID); err != nil {
		response.Error(c, http.StatusNotFound, "RESOURCE_NOT_FOUND", "Cabang tidak ditemukan.")
		return
	}

	src := strings.ToUpper(req.SourceSystem)
	slaPolicy := "STRICT_EXPIRY"
	if src == "TOP_OPERATOR" {
		slaPolicy = "ESCALATE_AND_PERSIST"
	}
	slaMinutes := 15
	_ = h.DB.QueryRow(`SELECT sla_minutes FROM client_transaction_types WHERE client_id = ? AND tx_code = ? LIMIT 1`, clientID, req.TxCode).Scan(&slaMinutes)

	if req.RequiredLevel == 0 {
		req.RequiredLevel = 4
	}
	if req.TargetFinalLvl < req.RequiredLevel {
		req.TargetFinalLvl = req.RequiredLevel
	}

	newID := fmt.Sprintf("TRX-%d", time.Now().Unix()%100000)
	expiresAt := time.Now().Add(time.Duration(slaMinutes) * time.Minute)
	var prodCat any = nil
	var prodBadge any = nil
	if req.ProductCategory != "" {
		prodCat = req.ProductCategory
		prodBadge = req.ProductBadge
	}

	_, err := h.DB.Exec(`
		INSERT INTO auth_requests
			(id, client_id, branch_id, external_ref_id, source_system, sla_policy, product_category, product_badge,
			 tx_code, title, customer_name, account_number, amount, description, maker_nip, maker_name,
			 required_level, target_final_level, require_dual_auth, status, sla_expires_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?)`,
		newID, clientID, branchID, req.ExternalRefID, src, slaPolicy, prodCat, prodBadge,
		req.TxCode, req.Title, req.CustomerName, req.AccountNumber, req.Amount, req.Description,
		req.MakerNIP, req.MakerName, req.RequiredLevel, req.TargetFinalLvl, req.RequireDualAuth, expiresAt,
	)
	if err != nil {
		response.Error(c, http.StatusConflict, "DUPLICATE_OR_ERROR", err.Error())
		return
	}

	response.Created(c, "CREATED", "Permintaan otorisasi berhasil masuk ke antrean.", gin.H{
		"id":             newID,
		"sla_policy":     slaPolicy,
		"sla_expires_at": expiresAt,
	})
}

func (h *IntegrationHandler) WebDecisionSync(c *gin.Context) {
	var req struct {
		RequestID string `json:"request_id" binding:"required"`
		Decision  string `json:"decision" binding:"required"` // APPROVED | REJECTED
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "request_id dan decision wajib diisi.")
		return
	}
	dec := strings.ToUpper(strings.TrimSpace(req.Decision))
	if dec != "APPROVED" && dec != "REJECTED" {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", "decision harus APPROVED atau REJECTED.")
		return
	}

	res, err := h.DB.Exec(`
		UPDATE auth_requests
		SET processed_via_web = 1, web_decision = ?, web_processed_at = NOW(3), status = 'WEB_PROCESSED', responded_at = NOW(3)
		WHERE id = ?`, dec, req.RequestID)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	rows, _ := res.RowsAffected()
	if rows == 0 {
		response.Error(c, http.StatusNotFound, "RESOURCE_NOT_FOUND", "Tiket tidak ditemukan.")
		return
	}

	response.OKWithMessage(c, "OK", "Status sinkronisasi kanal web berhasil diperbarui (mobile read-only).", gin.H{
		"request_id":        req.RequestID,
		"processed_via_web": true,
		"web_decision":      dec,
	})
}

func (h *IntegrationHandler) CallbackAck(c *gin.Context) {
	var req struct {
		OutboxID       string `json:"outbox_id" binding:"required"`
		HTTPStatusCode string `json:"http_status_code"`
		Success        bool   `json:"success"`
		ErrorMessage   string `json:"error_message"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}
	status := "SENT"
	if !req.Success {
		status = "NEEDS_REVIEW"
	}
	_, _ = h.DB.Exec(`UPDATE outbox_events SET status = ?, http_status_code = ?, last_error_message = ? WHERE id = ?`,
		status, req.HTTPStatusCode, nullableStr(req.ErrorMessage), req.OutboxID)
	response.OK(c, gin.H{"outbox_id": req.OutboxID, "status": status})
}
