package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"math"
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

type MonitoringHandler struct {
	DB *sql.DB
}

// resolveBranchScope applies hierarchy-based branch scoping shared by every
// monitoring endpoint (L4: 1st assigned branch, L5: 1 branch, L6/ADMIN: ALL or drill-down).
func (h *MonitoringHandler) resolveBranchScope(claims *security.Claims, reqBranchID string) (effectiveBranchID, accessScope string) {
	var branchJSON string
	_ = h.DB.QueryRow(`SELECT assigned_branch_ids_json FROM user_client_access WHERE user_id = ? AND client_id = ?`,
		claims.UserID, claims.ClientID,
	).Scan(&branchJSON)
	var assignedBranches []string
	_ = json.Unmarshal([]byte(branchJSON), &assignedBranches)

	accessScope = "L6_DIREKSI_CONSOLIDATED"
	effectiveBranchID = reqBranchID
	if claims.Level <= 4 {
		accessScope = "L4_SUPERVISOR_SINGLE_BRANCH"
		if len(assignedBranches) > 0 {
			effectiveBranchID = assignedBranches[0]
		}
	} else if claims.Level == 5 {
		accessScope = "L5_PINCAB_BRANCH"
		if effectiveBranchID == "ALL" || effectiveBranchID == "" {
			if len(assignedBranches) > 0 {
				effectiveBranchID = assignedBranches[0]
			}
		}
	}
	return effectiveBranchID, accessScope
}

func (h *MonitoringHandler) Overview(c *gin.Context) {
	claims := middleware.GetClaims(c)
	prodCat := strings.ToUpper(strings.TrimSpace(c.DefaultQuery("product_category", "ALL")))
	if prodCat != "SERTIFIKAT" && prodCat != "UMI" {
		prodCat = "ALL"
	}
	reqBranchID := strings.TrimSpace(c.DefaultQuery("branch_id", "ALL"))
	effectiveBranchID, accessScope := h.resolveBranchScope(claims, reqBranchID)

	var isCbsEnabled, isTopOpEnabled bool
	var eodCutoff string
	_ = h.DB.QueryRow(`SELECT is_cbs_enabled, is_top_operator_enabled, TIME_FORMAT(eod_reminder_time, '%H.%i WIB') FROM clients WHERE id = ?`,
		claims.ClientID,
	).Scan(&isCbsEnabled, &isTopOpEnabled, &eodCutoff)

	// 1. EOD CBS Status
	eodBranches := make([]gin.H, 0)
	hasRedAlert := false
	if isCbsEnabled {
		eodQ := `
			SELECT e.branch_id, b.branch_code, b.branch_name, e.eod_status, e.is_past_cutoff, e.pending_trx_count, e.cash_balance
			FROM monitoring_eod_status e
			JOIN branches b ON b.id = e.branch_id
			WHERE e.client_id = ?`
		eodArgs := []any{claims.ClientID}
		if effectiveBranchID != "" && effectiveBranchID != "ALL" {
			eodQ += ` AND e.branch_id = ?`
			eodArgs = append(eodArgs, effectiveBranchID)
		}
		rows, err := h.DB.Query(eodQ, eodArgs...)
		if err == nil {
			defer rows.Close()
			for rows.Next() {
				var bID, bCode, bName, st string
				var pastCutoff bool
				var pendCnt int
				var cashBal float64
				if err := rows.Scan(&bID, &bCode, &bName, &st, &pastCutoff, &pendCnt, &cashBal); err == nil {
					if st == "ALERT_RED" {
						hasRedAlert = true
					}
					eodBranches = append(eodBranches, gin.H{
						"branch_id":         bID,
						"branch_code":       bCode,
						"branch_name":       bName,
						"status":            st,
						"past_cutoff":       pastCutoff,
						"pending_trx_count": pendCnt,
						"cash_balance":      cashBal,
					})
				}
			}
		}
	}

	// 2. AO KPI
	aoQ := `
		SELECT COALESCE(SUM(active_ao_count), 0), COALESCE(SUM(late_leads_count), 0),
		       COALESCE(SUM(achieved_amount), 0), COALESCE(SUM(target_amount), 0)
		FROM monitoring_ao_targets WHERE client_id = ?`
	aoArgs := []any{claims.ClientID}
	if prodCat != "ALL" {
		aoQ += ` AND product_category = ?`
		aoArgs = append(aoArgs, prodCat)
	}
	if effectiveBranchID != "" && effectiveBranchID != "ALL" {
		aoQ += ` AND branch_id = ?`
		aoArgs = append(aoArgs, effectiveBranchID)
	}
	var activeAo, lateLeads int
	var achievedAmt, targetAmt float64
	_ = h.DB.QueryRow(aoQ, aoArgs...).Scan(&activeAo, &lateLeads, &achievedAmt, &targetAmt)
	achPct := 0.0
	if targetAmt > 0 {
		achPct = math.Round((achievedAmt/targetAmt)*1000) / 10
	}

	// 3. Credit SLA Pipeline (4 stages)
	stageDefs := []struct{ code, name, defSertifikat, defUmi string }{
		{"SURVEYOR", "Surveyor", "Maks. 2 Hari", "Maks. 4 Jam"},
		{"KREDIT_ANALIS_MEMO", "Kredit Analis Memorandum", "Maks. 2 Hari", "Maks. 4 Jam"},
		{"CHECKING_DATA", "Checking Data", "Maks. 1 Hari", "Maks. 2 Jam"},
		{"APPROVAL_MEMO", "Approval Memorandum", "Maks. 1 Hari", "Maks. 2 Jam"},
	}
	pipeQ := `
		SELECT pipeline_stage, COALESCE(SUM(active_count), 0), COALESCE(SUM(overdue_count), 0)
		FROM monitoring_sla_pipeline WHERE client_id = ?`
	pipeArgs := []any{claims.ClientID}
	if prodCat != "ALL" {
		pipeQ += ` AND product_category = ?`
		pipeArgs = append(pipeArgs, prodCat)
	}
	if effectiveBranchID != "" && effectiveBranchID != "ALL" {
		pipeQ += ` AND branch_id = ?`
		pipeArgs = append(pipeArgs, effectiveBranchID)
	}
	pipeQ += ` GROUP BY pipeline_stage`

	stageCounts := map[string][2]int{}
	if pRows, err := h.DB.Query(pipeQ, pipeArgs...); err == nil {
		defer pRows.Close()
		for pRows.Next() {
			var st string
			var act, ovd int
			if err := pRows.Scan(&st, &act, &ovd); err == nil {
				stageCounts[st] = [2]int{act, ovd}
			}
		}
	}

	slaUnitLabel := "Hari (Sertifikat) & Jam (UMI)"
	if prodCat == "SERTIFIKAT" {
		slaUnitLabel = "Hitungan Hari"
	} else if prodCat == "UMI" {
		slaUnitLabel = "Hitungan Jam"
	}

	stagesOut := make([]gin.H, 0, len(stageDefs))
	totalActive, totalOverdue := 0, 0
	for _, sd := range stageDefs {
		cnt := stageCounts[sd.code]
		totalActive += cnt[0]
		totalOverdue += cnt[1]
		thresh := sd.defSertifikat + " / " + sd.defUmi
		if prodCat == "SERTIFIKAT" {
			thresh = sd.defSertifikat
		} else if prodCat == "UMI" {
			thresh = sd.defUmi
		}
		stagesOut = append(stagesOut, gin.H{
			"stage_code":    sd.code,
			"stage":         sd.name,
			"active_count":  cnt[0],
			"overdue_count": cnt[1],
			"sla_threshold": thresh,
		})
	}

	// 4. Collectibility & Pastdue
	pdQ := `
		SELECT COALESCE(SUM(dpd_1_30_debtors), 0), COALESCE(SUM(dpd_1_30_amount), 0),
		       COALESCE(SUM(dpd_31_90_debtors), 0), COALESCE(SUM(dpd_31_90_amount), 0),
		       COALESCE(SUM(dpd_over_90_debtors), 0), COALESCE(SUM(dpd_over_90_amount), 0),
		       COALESCE(AVG(npl_ratio), 0)
		FROM monitoring_pastdue_summary WHERE client_id = ?`
	pdArgs := []any{claims.ClientID}
	if prodCat != "ALL" {
		pdQ += ` AND product_category = ?`
		pdArgs = append(pdArgs, prodCat)
	}
	if effectiveBranchID != "" && effectiveBranchID != "ALL" {
		pdQ += ` AND branch_id = ?`
		pdArgs = append(pdArgs, effectiveBranchID)
	}
	var d1, d2, d3 int
	var a1, a2, a3, npl float64
	_ = h.DB.QueryRow(pdQ, pdArgs...).Scan(&d1, &a1, &d2, &a2, &d3, &a3, &npl)
	npl = math.Round(npl*100) / 100

	// Branch list for filter dropdown
	bRows, _ := h.DB.Query(`SELECT id, branch_code, branch_name FROM branches WHERE client_id = ? AND is_active = 1 ORDER BY branch_name`, claims.ClientID)
	branchesList := make([]gin.H, 0)
	if bRows != nil {
		defer bRows.Close()
		for bRows.Next() {
			var id, code, name string
			if err := bRows.Scan(&id, &code, &name); err == nil {
				branchesList = append(branchesList, gin.H{"id": id, "code": code, "name": name})
			}
		}
	}

	response.OK(c, gin.H{
		"filters_applied": gin.H{
			"product_category": prodCat,
			"branch_id":        effectiveBranchID,
			"access_scope":     accessScope,
		},
		"available_branches": branchesList,
		"eod_cbs_status": gin.H{
			"visible":       isCbsEnabled,
			"cutoff_time":   eodCutoff,
			"has_red_alert": hasRedAlert,
			"branches":      eodBranches,
		},
		"ao_kpi": gin.H{
			"visible":          isTopOpEnabled,
			"active_ao_count":  activeAo,
			"late_leads_count": lateLeads,
			"achieved_amount":  achievedAmt,
			"target_amount":    targetAmt,
			"achievement_pct":  achPct,
		},
		"credit_sla_pipeline": gin.H{
			"visible":        isTopOpEnabled,
			"sla_unit_label": slaUnitLabel,
			"total_active":   totalActive,
			"total_overdue":  totalOverdue,
			"stages":         stagesOut,
		},
		"collectibility_pastdue": gin.H{
			"visible":   isTopOpEnabled,
			"npl_ratio": npl,
			"buckets": gin.H{
				"dpd_1_30":        gin.H{"debtors": d1, "amount": a1},
				"dpd_31_90":       gin.H{"debtors": d2, "amount": a2},
				"dpd_over_90_npl": gin.H{"debtors": d3, "amount": a3},
			},
		},
	})
}

// AOLeads returns the granular lead list for the "Aktivitas AO by Produk" monitoring pillar:
// one row per application, so the client can compute status/amount/NOA breakdowns and drill-downs.
func (h *MonitoringHandler) AOLeads(c *gin.Context) {
	claims := middleware.GetClaims(c)
	prodCat := strings.ToUpper(strings.TrimSpace(c.DefaultQuery("product_category", "SERTIFIKAT")))
	if prodCat != "SERTIFIKAT" && prodCat != "UMI" {
		prodCat = "SERTIFIKAT"
	}
	period := strings.ToUpper(strings.TrimSpace(c.DefaultQuery("period", "MTD")))
	reqBranchID := strings.TrimSpace(c.DefaultQuery("branch_id", "ALL"))
	effectiveBranchID, _ := h.resolveBranchScope(claims, reqBranchID)

	q := `
		SELECT l.id, l.branch_id, b.branch_name, l.application_type, l.status,
		       l.debtor_name, l.ao_name, l.ao_nip, l.amount, l.aging_label
		FROM monitoring_ao_leads l
		JOIN branches b ON b.id = l.branch_id
		WHERE l.client_id = ? AND l.product_category = ?`
	args := []any{claims.ClientID, prodCat}
	if effectiveBranchID != "" && effectiveBranchID != "ALL" {
		q += ` AND l.branch_id = ?`
		args = append(args, effectiveBranchID)
	}
	switch period {
	case "TODAY":
		q += ` AND DATE(l.submitted_at) = CURDATE()`
	case "YTD":
		q += ` AND YEAR(l.submitted_at) = YEAR(CURDATE())`
	default: // MTD
		q += ` AND YEAR(l.submitted_at) = YEAR(CURDATE()) AND MONTH(l.submitted_at) = MONTH(CURDATE())`
	}
	q += ` ORDER BY l.submitted_at DESC`

	rows, err := h.DB.Query(q, args...)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	defer rows.Close()

	leads := make([]gin.H, 0)
	for rows.Next() {
		var id, branchID, branchName, appType, status, debtor, aoName, aoNip, aging string
		var amount float64
		if err := rows.Scan(&id, &branchID, &branchName, &appType, &status, &debtor, &aoName, &aoNip, &amount, &aging); err == nil {
			leads = append(leads, gin.H{
				"id":          id,
				"debtor":      debtor,
				"branch_id":   branchID,
				"branch_name": branchName,
				"ao":          aoName,
				"nip":         aoNip,
				"type":        appType,
				"status":      status,
				"amount":      amount,
				"aging":       aging,
			})
		}
	}

	response.OK(c, gin.H{
		"product_category": prodCat,
		"period":           period,
		"branch_id":        effectiveBranchID,
		"leads":            leads,
	})
}

// EarlyWarning returns the 3 "Perlu Perhatian" lists (Debitur Menunggak, Jatuh Tempo
// Pembiayaan H-7, Deposito Jatuh Tempo H-7) for the Early Warning monitoring pillar.
func (h *MonitoringHandler) EarlyWarning(c *gin.Context) {
	claims := middleware.GetClaims(c)
	reqBranchID := strings.TrimSpace(c.DefaultQuery("branch_id", "ALL"))
	effectiveBranchID, _ := h.resolveBranchScope(claims, reqBranchID)
	branchFilter := effectiveBranchID != "" && effectiveBranchID != "ALL"

	// 1. Debitur Menunggak
	arrearsQ := `
		SELECT e.id, e.branch_id, b.branch_name, e.debtor_name, e.account_number, e.ao_name,
		       e.kol_level, e.dpd_days, e.arrears_amount, e.outstanding_amount,
		       e.principal_due, e.interest_due, DATE_FORMAT(e.due_date, '%d %b %Y'), e.product_name, e.product_category
		FROM monitoring_early_warning_arrears e
		JOIN branches b ON b.id = e.branch_id
		WHERE e.client_id = ?`
	arrearsArgs := []any{claims.ClientID}
	if branchFilter {
		arrearsQ += ` AND e.branch_id = ?`
		arrearsArgs = append(arrearsArgs, effectiveBranchID)
	}
	arrearsQ += ` ORDER BY e.dpd_days DESC`

	menunggak := make([]gin.H, 0)
	if rows, err := h.DB.Query(arrearsQ, arrearsArgs...); err == nil {
		defer rows.Close()
		for rows.Next() {
			var id, branchID, branchName, debtor, account, ao, kol, dueDate, product, prodCat string
			var dpd int
			var arrears, outstanding, principalDue, interestDue float64
			if err := rows.Scan(&id, &branchID, &branchName, &debtor, &account, &ao, &kol, &dpd, &arrears, &outstanding, &principalDue, &interestDue, &dueDate, &product, &prodCat); err == nil {
				menunggak = append(menunggak, gin.H{
					"id": id, "name": debtor, "account": account, "branch_id": branchID, "branch_name": branchName,
					"ao": ao, "kol": kol, "dpd": dpd, "arrears": arrears, "outstanding": outstanding,
					"principal_due": principalDue, "interest_due": interestDue, "due_date": dueDate, "product_name": product,
					"product": prodCat,
				})
			}
		}
	}

	// 2. Debitur Jatuh Tempo Pembiayaan H-7
	jtpQ := `
		SELECT j.id, j.branch_id, b.branch_name, j.debtor_name, j.account_number, j.facility_name, j.ao_name,
		       DATE_FORMAT(j.start_date, '%d %b %Y'), DATE_FORMAT(j.due_date, '%d %b %Y'), DATEDIFF(j.due_date, CURDATE()),
		       j.plafon_amount, j.outstanding_amount, j.product_category
		FROM monitoring_early_warning_jtp j
		JOIN branches b ON b.id = j.branch_id
		WHERE j.client_id = ? AND j.due_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)`
	jtpArgs := []any{claims.ClientID}
	if branchFilter {
		jtpQ += ` AND j.branch_id = ?`
		jtpArgs = append(jtpArgs, effectiveBranchID)
	}
	jtpQ += ` ORDER BY j.due_date ASC`

	jtpH7 := make([]gin.H, 0)
	if rows, err := h.DB.Query(jtpQ, jtpArgs...); err == nil {
		defer rows.Close()
		for rows.Next() {
			var id, branchID, branchName, debtor, account, facility, ao, startDate, dueDate, prodCat string
			var daysLeft int
			var plafon, outstanding float64
			if err := rows.Scan(&id, &branchID, &branchName, &debtor, &account, &facility, &ao, &startDate, &dueDate, &daysLeft, &plafon, &outstanding, &prodCat); err == nil {
				jtpH7 = append(jtpH7, gin.H{
					"id": id, "name": debtor, "account": account, "facility": facility, "branch_id": branchID, "branch_name": branchName,
					"ao": ao, "start_date": startDate, "due_date": dueDate, "countdown": fmt.Sprintf("H-%d", daysLeft), "days_left": daysLeft,
					"plafon": plafon, "outstanding": outstanding, "product": prodCat,
				})
			}
		}
	}

	// 3. Deposito Jatuh Tempo H-7
	depQ := `
		SELECT d.id, d.branch_id, b.branch_name, d.customer_name, d.bilyet_number, d.tenor_label,
		       DATE_FORMAT(d.open_date, '%d %b %Y'), DATE_FORMAT(d.due_date, '%d %b %Y'), DATEDIFF(d.due_date, CURDATE()),
		       d.principal_amount, d.rate_label, d.rollover_instruction
		FROM monitoring_early_warning_deposito d
		JOIN branches b ON b.id = d.branch_id
		WHERE d.client_id = ? AND d.due_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)`
	depArgs := []any{claims.ClientID}
	if branchFilter {
		depQ += ` AND d.branch_id = ?`
		depArgs = append(depArgs, effectiveBranchID)
	}
	depQ += ` ORDER BY d.due_date ASC`

	depositoH7 := make([]gin.H, 0)
	if rows, err := h.DB.Query(depQ, depArgs...); err == nil {
		defer rows.Close()
		for rows.Next() {
			var id, branchID, branchName, name, bilyet, tenor, openDate, dueDate, rate, rollover string
			var daysLeft int
			var principal float64
			if err := rows.Scan(&id, &branchID, &branchName, &name, &bilyet, &tenor, &openDate, &dueDate, &daysLeft, &principal, &rate, &rollover); err == nil {
				depositoH7 = append(depositoH7, gin.H{
					"id": id, "name": name, "bilyet": bilyet, "branch_id": branchID, "branch_name": branchName, "tenor": tenor,
					"open_date": openDate, "due_date": dueDate, "countdown": fmt.Sprintf("H-%d", daysLeft), "days_left": daysLeft,
					"principal": principal, "rate": rate, "rollover": rollover,
				})
			}
		}
	}

	response.OK(c, gin.H{
		"branch_id":   effectiveBranchID,
		"menunggak":   menunggak,
		"jtp_h7":      jtpH7,
		"deposito_h7": depositoH7,
	})
}

func (h *MonitoringHandler) TriggerCBSSync(c *gin.Context) {
	claims := middleware.GetClaims(c)

	rows, err := h.DB.Query(`
		SELECT id_otorisasi, kode_cabang, kode_transaksi, no_rekening, nama_nasabah, nominal, COALESCE(pesan_detail, ''), user_maker
		FROM flg_otorisasi
		WHERE otorisasi = 0
		ORDER BY waktu_input ASC`)
	if err != nil {
		response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", err.Error())
		return
	}
	defer rows.Close()

	synced := 0
	for rows.Next() {
		var idOto int64
		var kodeCabang, kodeTx, noRek, namaNasabah, detail, userMaker string
		var nominal float64
		if err := rows.Scan(&idOto, &kodeCabang, &kodeTx, &noRek, &namaNasabah, &nominal, &detail, &userMaker); err != nil {
			continue
		}

		extRef := fmt.Sprintf("CBS-FLG-%d", idOto)
		var exists int
		_ = h.DB.QueryRow(`SELECT COUNT(*) FROM auth_requests WHERE client_id = ? AND external_ref_id = ?`, claims.ClientID, extRef).Scan(&exists)
		if exists > 0 {
			continue
		}

		var branchID string
		err := h.DB.QueryRow(`SELECT id FROM branches WHERE client_id = ? AND branch_code = ? LIMIT 1`, claims.ClientID, kodeCabang).Scan(&branchID)
		if err != nil {
			// Fallback to first branch of tenant if branch code belongs to another tenant
			_ = h.DB.QueryRow(`SELECT id FROM branches WHERE client_id = ? LIMIT 1`, claims.ClientID).Scan(&branchID)
		}
		if branchID == "" {
			continue
		}

		slaMinutes := 10
		txTitle := kodeTx
		_ = h.DB.QueryRow(`SELECT tx_name, sla_minutes FROM client_transaction_types WHERE client_id = ? AND tx_code = ? LIMIT 1`,
			claims.ClientID, kodeTx,
		).Scan(&txTitle, &slaMinutes)

		reqLevel := 4
		if nominal > 50000000 {
			reqLevel = 5
		}
		newReqID := fmt.Sprintf("TRX-%d", 9100+idOto)
		expiresAt := time.Now().Add(time.Duration(slaMinutes) * time.Minute)

		_, err = h.DB.Exec(`
			INSERT INTO auth_requests
				(id, client_id, branch_id, external_ref_id, source_system, sla_policy, tx_code, title,
				 customer_name, account_number, amount, description, maker_nip, maker_name,
				 required_level, target_final_level, status, sla_expires_at)
			VALUES (?, ?, ?, ?, 'CBS', 'STRICT_EXPIRY', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?)`,
			newReqID, claims.ClientID, branchID, extRef, kodeTx, txTitle,
			namaNasabah, noRek, nominal, detail, userMaker, "Teller CBS ("+userMaker+")",
			reqLevel, reqLevel, expiresAt,
		)
		if err == nil {
			synced++
		}
	}

	response.OKWithMessage(c, "OK", fmt.Sprintf("CBS Poller Sync selesai. %d transaksi baru ditarik dari flg_otorisasi.", synced), gin.H{
		"synced_count": synced,
	})
}

func (h *MonitoringHandler) EvaluateSLA(c *gin.Context) {
	claims := middleware.GetClaims(c)
	now := time.Now()

	// 1. CBS STRICT_EXPIRY -> EXPIRED (flg=3)
	cbsRows, _ := h.DB.Query(`
		SELECT id, external_ref_id, amount FROM auth_requests
		WHERE client_id = ? AND source_system = 'CBS' AND status IN ('PENDING','AWAITING_SECOND_APPROVER') AND sla_expires_at < ?`,
		claims.ClientID, now,
	)
	expiredCount := 0
	if cbsRows != nil {
		defer cbsRows.Close()
		for cbsRows.Next() {
			var id, extRef string
			var amt float64
			if err := cbsRows.Scan(&id, &extRef, &amt); err == nil {
				note := "Waktu tunggu habis, layar Teller dibuka untuk input ulang"
				_, _ = h.DB.Exec(`UPDATE auth_requests SET status = 'EXPIRED', expired_note = ?, responded_at = NOW(3) WHERE id = ?`, note, id)
				_, _ = h.DB.Exec(`UPDATE flg_otorisasi SET otorisasi = 3, alasan_tolak = ?, waktu_oto = NOW(3) WHERE CONCAT('CBS-FLG-', id_otorisasi) = ?`, note, extRef)
				_, _ = h.DB.Exec(`
					INSERT INTO outbox_events (id, client_id, request_id, idempotency_key, target_system, endpoint_path, flg_otorisasi_value, payload_json, status, http_status_code)
					VALUES (UUID(), ?, ?, ?, 'CBS', '/cbs/flg_otorisasi/update', 3, ?, 'SENT', '200 OK')`,
					claims.ClientID, id, uuid.New().String(), fmt.Sprintf(`{"request_id":"%s","flg_otorisasi":3}`, id),
				)
				expiredCount++
			}
		}
	}

	// 2. TOP_OPERATOR ESCALATE_AND_PERSIST -> is_overdue=1, is_escalated=1, persist in queue
	topRows, _ := h.DB.Query(`
		SELECT id, amount, required_level, target_final_level FROM auth_requests
		WHERE client_id = ? AND source_system = 'TOP_OPERATOR' AND status IN ('PENDING','AWAITING_SECOND_APPROVER') AND sla_expires_at < ? AND is_overdue = 0`,
		claims.ClientID, now,
	)
	escalatedCount := 0
	if topRows != nil {
		defer topRows.Close()
		for topRows.Next() {
			var id string
			var amt float64
			var reqLvl, tgtLvl int
			if err := topRows.Scan(&id, &amt, &reqLvl, &tgtLvl); err == nil {
				nextLvl := reqLvl
				if reqLvl < tgtLvl {
					nextLvl = reqLvl + 1
				}
				_, _ = h.DB.Exec(`UPDATE auth_requests SET is_overdue = 1, is_escalated = 1, required_level = ? WHERE id = ?`, nextLvl, id)
				_ = audit.Log(h.DB, audit.Entry{
					ClientID: claims.ClientID, ActorNIP: "SYSTEM", ActorName: "SLA Evaluator Service", ActorRole: "SYSTEM",
					ActionType: "ESCALATE", ReferenceID: id, Amount: &amt, IPAddress: c.ClientIP(),
					DeviceID: "SaaS Gateway", Details: fmt.Sprintf("SLA TOP Operator terlampaui -> OVERDUE / ESCALATED (Level %d)", nextLvl),
				})
				escalatedCount++
			}
		}
	}

	response.OKWithMessage(c, "OK", "Evaluasi SLA selesai.", gin.H{
		"cbs_expired_count":         expiredCount,
		"top_operator_escalated":    escalatedCount,
	})
}
