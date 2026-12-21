package handlers

import (
	"database/sql"

	"top-authorization-backend/internal/middleware"
	"top-authorization-backend/internal/response"

	"github.com/gin-gonic/gin"
)

type DashboardHandler struct {
	DB *sql.DB
}

func (h *DashboardHandler) Summary(c *gin.Context) {
	claims := middleware.GetClaims(c)

	var pendingCnt, approvedCnt, rejectedCnt, expiredCnt int
	_ = h.DB.QueryRow(`
		SELECT
			COALESCE(SUM(CASE WHEN status IN ('PENDING','AWAITING_SECOND_APPROVER') THEN 1 ELSE 0 END), 0),
			COALESCE(SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END), 0),
			COALESCE(SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END), 0),
			COALESCE(SUM(CASE WHEN status = 'EXPIRED' THEN 1 ELSE 0 END), 0)
		FROM auth_requests
		WHERE client_id = ?`, claims.ClientID,
	).Scan(&pendingCnt, &approvedCnt, &rejectedCnt, &expiredCnt)

	var limitTx, limitDaily float64
	_ = h.DB.QueryRow(`SELECT limit_per_tx, limit_daily FROM user_client_access WHERE user_id = ? AND client_id = ?`,
		claims.UserID, claims.ClientID,
	).Scan(&limitTx, &limitDaily)

	var isCbsEnabled, isTopOpEnabled bool
	var eodTime, shortName string
	_ = h.DB.QueryRow(`SELECT short_name, is_cbs_enabled, is_top_operator_enabled, TIME_FORMAT(eod_reminder_time, '%H:%i') FROM clients WHERE id = ?`,
		claims.ClientID,
	).Scan(&shortName, &isCbsEnabled, &isTopOpEnabled, &eodTime)

	// EOD Alert Red count
	var redAlerts int
	if isCbsEnabled {
		_ = h.DB.QueryRow(`SELECT COUNT(*) FROM monitoring_eod_status WHERE client_id = ? AND eod_status = 'ALERT_RED'`, claims.ClientID).Scan(&redAlerts)
	}

	// Top 3 pending queue
	rows, err := h.DB.Query(`
		SELECT ar.id, ar.source_system, ar.sla_policy, COALESCE(ar.product_badge, ''), ar.tx_code,
		       ar.title, ar.customer_name, ar.amount, ar.status, ar.required_level, ar.is_overdue,
		       ar.is_escalated, ar.require_dual_auth, ar.sla_expires_at, b.branch_name
		FROM auth_requests ar
		JOIN branches b ON b.id = ar.branch_id
		WHERE ar.client_id = ? AND ar.status IN ('PENDING', 'AWAITING_SECOND_APPROVER')
		ORDER BY ar.is_overdue DESC, ar.sla_expires_at ASC
		LIMIT 3`, claims.ClientID)
	topQueue := make([]gin.H, 0)
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var id, source, slaPolicy, prodBadge, txCode, title, custName, status, branchName string
			var amount float64
			var reqLevel int
			var isOverdue, isEscalated, dualAuth bool
			var expiresAt sql.NullTime
			if err := rows.Scan(&id, &source, &slaPolicy, &prodBadge, &txCode, &title, &custName, &amount, &status, &reqLevel, &isOverdue, &isEscalated, &dualAuth, &expiresAt, &branchName); err == nil {
				topQueue = append(topQueue, gin.H{
					"id":                id,
					"source_system":     source,
					"sla_policy":        slaPolicy,
					"product_badge":     prodBadge,
					"tx_code":           txCode,
					"title":             title,
					"customer_name":     custName,
					"amount":            amount,
					"status":            status,
					"required_level":    reqLevel,
					"is_overdue":        isOverdue,
					"is_escalated":      isEscalated,
					"require_dual_auth": dualAuth,
					"sla_expires_at":    expiresAt.Time,
					"branch_name":       branchName,
				})
			}
		}
	}

	response.OK(c, gin.H{
		"tenant": gin.H{
			"short_name":              shortName,
			"is_cbs_enabled":          isCbsEnabled,
			"is_top_operator_enabled": isTopOpEnabled,
			"eod_reminder_time":       eodTime,
		},
		"stats": gin.H{
			"pending":  pendingCnt,
			"approved": approvedCnt,
			"rejected": rejectedCnt,
			"expired":  expiredCnt,
		},
		"authority": gin.H{
			"role":         claims.Role,
			"level":        claims.Level,
			"limit_per_tx": limitTx,
			"limit_daily":  limitDaily,
		},
		"eod_banner": gin.H{
			"visible":         isCbsEnabled && redAlerts > 0,
			"red_alert_count": redAlerts,
			"cutoff_time":     eodTime + " WIB",
		},
		"top_queue": topQueue,
	})
}
