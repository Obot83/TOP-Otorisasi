package seed

import (
	"database/sql"
	"fmt"
	"log"
	"time"

	"top-authorization-backend/internal/audit"
	"top-authorization-backend/internal/security"
)

const (
	TenantPrimaID     = "11111111-1111-4111-8111-111111111101"
	TenantNusantaraID = "11111111-1111-4111-8111-111111111102"

	BranchJktID = "22222222-2222-4222-8222-222222222201"
	BranchSbyID = "22222222-2222-4222-8222-222222222202"
	BranchBdgID = "22222222-2222-4222-8222-222222222203"
	BranchMdnID = "22222222-2222-4222-8222-222222222204"
	BranchMksID = "22222222-2222-4222-8222-222222222205"

	UserAdminID   = "33333333-3333-4333-8333-333333333301"
	UserBudiID    = "33333333-3333-4333-8333-333333333302"
	UserPincabID  = "33333333-3333-4333-8333-333333333303"
	UserDireksiID = "33333333-3333-4333-8333-333333333304"
	UserRinaID    = "33333333-3333-4333-8333-333333333305"
)

// EnsureDemoData seeds branches, users, limits, transactions, monitoring, outbox, and audit logs if users table is empty.
func EnsureDemoData(db *sql.DB) error {
	var userCount int
	if err := db.QueryRow(`SELECT COUNT(*) FROM users`).Scan(&userCount); err != nil {
		return err
	}
	if userCount > 0 {
		return nil
	}
	log.Println("[SEED] Seeding initial demo data into top_authorization_db...")

	// 1. Branches
	branches := []struct {
		id, clientID, code, name, region string
	}{
		{BranchJktID, TenantPrimaID, "JKT-PST", "KC Jakarta Pusat", "Jabodetabek"},
		{BranchSbyID, TenantPrimaID, "SBY-01", "KC Surabaya Timur", "Jawa Timur"},
		{BranchBdgID, TenantPrimaID, "BDG-01", "KC Bandung Dago", "Jawa Barat"},
		{BranchMdnID, TenantNusantaraID, "MDN-01", "KC Medan Utama", "Sumatera"},
		{BranchMksID, TenantNusantaraID, "MKS-01", "KC Makassar", "Sulawesi"},
	}
	for _, b := range branches {
		_, err := db.Exec(`
			INSERT INTO branches (id, client_id, branch_code, branch_name, region, is_active)
			VALUES (?, ?, ?, ?, ?, 1)
			ON DUPLICATE KEY UPDATE branch_name = VALUES(branch_name)`,
			b.id, b.clientID, b.code, b.name, b.region,
		)
		if err != nil {
			return fmt.Errorf("seed branches: %w", err)
		}
	}

	// 2. Users with real Argon2id hashes
	type userSeed struct {
		id, clientID, nip, username, fullName, email, password, pin string
		requiresPinSetup                                           bool
		role                                                       string
		level                                                      int
		is2FA, isFingerprint                                       bool
		ringtone                                                   string
	}
	users := []userSeed{
		{UserAdminID, TenantPrimaID, "19850101", "admin", "Hendra Wijaya", "hendra.wijaya@bprprima.co.id", "admin123", "112233", false, "ADMIN", 9, false, true, "Chime"},
		{UserBudiID, TenantPrimaID, "19900412", "budi", "Budi Santoso", "budi.santoso@bprprima.co.id", "budi123", "123456", false, "SUPERVISOR", 4, false, true, "Bell"},
		{UserPincabID, TenantPrimaID, "19820817", "pincab", "Siti Rahmawati", "siti.rahmawati@bprprima.co.id", "pincab123", "654321", false, "PINCAB", 5, true, true, "Marimba"},
		{UserDireksiID, TenantPrimaID, "19781105", "direksi", "Drs. Bambang Sutrisno", "bambang.sutrisno@bprprima.co.id", "direksi123", "998877", false, "DIREKSI", 6, false, true, "Chime"},
		{UserRinaID, TenantPrimaID, "19950620", "rina", "Rina Marlina", "rina.marlina@bprprima.co.id", "rina123", "", true, "SUPERVISOR", 4, false, false, "Pop"},
	}

	for _, u := range users {
		pwHash, err := security.HashArgon2id(u.password)
		if err != nil {
			return err
		}
		var pinHash any = nil
		if u.pin != "" {
			ph, err := security.HashArgon2id(u.pin)
			if err != nil {
				return err
			}
			pinHash = ph
		}
		_, err = db.Exec(`
			INSERT INTO users
				(id, client_id, nip, username, full_name, email, password_hash, pin_hash, requires_pin_setup, role_code, hierarchy_level, is_2fa_enabled, is_fingerprint_enabled, ringtone_preference, is_active)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
			ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
			u.id, u.clientID, u.nip, u.username, u.fullName, u.email, pwHash, pinHash,
			u.requiresPinSetup, u.role, u.level, u.is2FA, u.isFingerprint, u.ringtone,
		)
		if err != nil {
			return fmt.Errorf("seed user %s: %w", u.username, err)
		}
	}

	// 3. User Client Access (Multi-Tenant Federation)
	accessRows := []struct {
		id, userID, clientID, role string
		level                      int
		limitTx, limitDaily        float64
		branchJSON                 string
	}{
		{"44444444-4444-4444-8444-444444444401", UserAdminID, TenantPrimaID, "ADMIN", 9, 0, 0, fmt.Sprintf(`["%s","%s","%s"]`, BranchJktID, BranchSbyID, BranchBdgID)},
		{"44444444-4444-4444-8444-444444444402", UserAdminID, TenantNusantaraID, "ADMIN", 9, 0, 0, fmt.Sprintf(`["%s","%s"]`, BranchMdnID, BranchMksID)},
		{"44444444-4444-4444-8444-444444444403", UserBudiID, TenantPrimaID, "SUPERVISOR", 4, 50000000, 250000000, fmt.Sprintf(`["%s","%s"]`, BranchJktID, BranchSbyID)},
		{"44444444-4444-4444-8444-444444444404", UserPincabID, TenantPrimaID, "PINCAB", 5, 500000000, 2000000000, fmt.Sprintf(`["%s","%s","%s"]`, BranchJktID, BranchSbyID, BranchBdgID)},
		{"44444444-4444-4444-8444-444444444405", UserDireksiID, TenantPrimaID, "DIREKSI", 6, 0, 0, fmt.Sprintf(`["%s","%s","%s"]`, BranchJktID, BranchSbyID, BranchBdgID)},
		{"44444444-4444-4444-8444-444444444406", UserDireksiID, TenantNusantaraID, "DIREKSI", 6, 0, 0, fmt.Sprintf(`["%s","%s"]`, BranchMdnID, BranchMksID)},
		{"44444444-4444-4444-8444-444444444407", UserRinaID, TenantPrimaID, "SUPERVISOR", 4, 50000000, 200000000, fmt.Sprintf(`["%s"]`, BranchJktID)},
	}
	for _, a := range accessRows {
		_, err := db.Exec(`
			INSERT INTO user_client_access (id, user_id, client_id, role_code, hierarchy_level, limit_per_tx, limit_daily, assigned_branch_ids_json, is_active)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
			ON DUPLICATE KEY UPDATE limit_per_tx = VALUES(limit_per_tx)`,
			a.id, a.userID, a.clientID, a.role, a.level, a.limitTx, a.limitDaily, a.branchJSON,
		)
		if err != nil {
			return fmt.Errorf("seed user_client_access: %w", err)
		}
	}

	// 4. Auth Limits Matrix
	limits := []struct {
		id, clientID, role string
		level              int
		source             string
		maxTx, maxDaily    float64
		dual               bool
		desc               string
	}{
		{"55555555-5555-4555-8555-555555555501", TenantPrimaID, "SUPERVISOR", 4, "CBS", 50000000, 250000000, false, "Penarikan overlimit & void operasional <= Rp 50 Jt"},
		{"55555555-5555-4555-8555-555555555502", TenantPrimaID, "PINCAB", 5, "CBS", 500000000, 2000000000, false, "Break deposito, backdate & transaksi cabang <= Rp 500 Jt"},
		{"55555555-5555-4555-8555-555555555503", TenantPrimaID, "PINCAB", 5, "TOP_OPERATOR", 500000000, 2500000000, true, "Memorandum kredit komite A (Wajib Dual Auth)"},
		{"55555555-5555-4555-8555-555555555504", TenantPrimaID, "DIREKSI", 6, "TOP_OPERATOR", 0, 0, true, "Limit puncak > Rp 500 Jt & waive pelunasan (Dual Auth)"},
	}
	for _, l := range limits {
		_, err := db.Exec(`
			INSERT INTO auth_limits (id, client_id, role_code, hierarchy_level, source_system, max_amount_per_tx, max_amount_daily, require_dual_auth, description)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
			ON DUPLICATE KEY UPDATE description = VALUES(description)`,
			l.id, l.clientID, l.role, l.level, l.source, l.maxTx, l.maxDaily, l.dual, l.desc,
		)
		if err != nil {
			return fmt.Errorf("seed auth_limits: %w", err)
		}
	}

	// 5. Auth Requests (CBS & TOP Operator)
	now := time.Now()
	requests := []struct {
		id, clientID, branchID, extRef, source, slaPolicy, prodCat, prodBadge, txCode, title, custName, accNo string
		amount                                                                                              float64
		desc, makerNip, makerName                                                                           string
		reqLevel, targetLevel                                                                               int
		isEscalated, isOverdue, dualAuth, viaWeb                                                            bool
		webDec                                                                                              any
		stagingStopped                                                                                      bool
		status                                                                                              string
		expiresAt                                                                                           time.Time
		respondedAt                                                                                         any
		createdAt                                                                                           time.Time
	}{
		{
			"TRX-9081", TenantPrimaID, BranchJktID, "CBS-FLG-9081", "CBS", "STRICT_EXPIRY", "", "", "TRANSAKSI_TAB",
			"Penarikan Tunai Overlimit Tabungan", "PT Karya Mandiri Sejahtera", "101-004-889210", 45000000,
			"Penarikan tunai di teller melebihi limit teller reguler untuk pembayaran vendor.", "19960510", "Dewi Lestari (Teller 01)",
			4, 4, false, false, false, false, nil, false, "PENDING",
			now.Add(180 * time.Second), nil, now.Add(-1 * time.Minute),
		},
		{
			"TRX-9082", TenantPrimaID, BranchJktID, "TOP-OP-9082", "TOP_OPERATOR", "ESCALATE_AND_PERSIST", "SERTIFIKAT",
			"Approval Memorandum - Produk Sertifikat (SHM/SHGB)", "APPROVAL_MEMORANDUM",
			"Approval Memorandum Komite Kredit", "PT Nusantara Indah Jaya", "305-011-442910", 185000000,
			"Pencairan fasilitas kredit modal kerja dengan agunan SHM No. 2210 Jakarta Pusat.", "19920904", "Agus Setiawan (Account Officer)",
			5, 6, true, true, false, false, nil, false, "PENDING",
			now.Add(-45 * time.Second), nil, now.Add(-15 * time.Minute),
		},
		{
			"TRX-9083", TenantPrimaID, BranchSbyID, "TOP-OP-9083", "TOP_OPERATOR", "ESCALATE_AND_PERSIST", "SERTIFIKAT",
			"Approval Memorandum - Produk Sertifikat (SHM/SHGB)", "MEMORANDUM_KREDIT",
			"Usulan Pencairan Kredit Modal Kerja", "CV Baja Makmur Sentosa", "305-012-776100", 420000000,
			"Pencairan kredit modal kerja konstruksi baja (Tahap Approver ke-2 Dual Authorization).", "19920904", "Agus Setiawan (Account Officer)",
			5, 5, false, false, true, false, nil, false, "AWAITING_SECOND_APPROVER",
			now.Add(1800 * time.Second), nil, now.Add(-4 * time.Minute),
		},
		{
			"TRX-9086", TenantPrimaID, BranchJktID, "TOP-OP-9086", "TOP_OPERATOR", "ESCALATE_AND_PERSIST", "SERTIFIKAT",
			"Approval Memorandum - Produk Sertifikat (SHM/SHGB)", "APPROVAL_MEMORANDUM",
			"Approval Memorandum Komite Kredit (Tahap 1)", "PT Sentosa Abadi Properti", "305-015-882310", 320000000,
			"Pengajuan kredit investasi komersial yang memerlukan Dual Authorization (Approver 1 & Approver 2).", "19920904", "Agus Setiawan (Account Officer)",
			4, 5, false, false, true, false, nil, false, "PENDING",
			now.Add(2400 * time.Second), nil, now.Add(-2 * time.Minute),
		},
		{
			"TRX-9085", TenantPrimaID, BranchJktID, "CBS-FLG-9085", "CBS", "STRICT_EXPIRY", "", "", "BACKDATE_TABUNGAN",
			"Koreksi Valuta Setoran Kliring (Self-Maker)", "PT Sinar Abadi Logistik", "101-007-994120", 28000000,
			"Koreksi tanggal valuta setoran kliring nasabah korporasi (diinput oleh NIP 19900412).", "19900412", "Budi Santoso (Supervisor)",
			4, 4, false, false, false, false, nil, false, "PENDING",
			now.Add(300 * time.Second), nil, now.Add(-3 * time.Minute),
		},
		{
			"TRX-9084", TenantNusantaraID, BranchMdnID, "CBS-FLG-9084", "CBS", "STRICT_EXPIRY", "", "", "BACKDATE_TABUNGAN",
			"Back Date Mutasi Tabungan Korporasi", "PT Medan Agro Lestari", "401-002-559120", 95000000,
			"Koreksi tanggal valuta setoran kliring H-1 akibat gangguan jaringan komunikasi cabang.", "19910514", "Taufik Hidayat (Head Teller)",
			5, 5, false, false, false, false, nil, false, "PENDING",
			now.Add(240 * time.Second), nil, now.Add(-1 * time.Minute),
		},
		{
			"TRX-9079", TenantPrimaID, BranchJktID, "CBS-FLG-9079", "CBS", "STRICT_EXPIRY", "", "", "BATAL_TRANSAKSI_TAB",
			"Void Transaksi Setoran Tunai", "Koperasi Karyawan Sejahtera", "101-008-331900", 22500000,
			"Pembatalan salah input nominal digit setoran tunai pada slip nasabah.", "19970311", "Dian Permata (Teller 02)",
			4, 4, false, false, false, false, nil, false, "APPROVED",
			now.Add(-50 * time.Minute), now.Add(-52 * time.Minute), now.Add(-55 * time.Minute),
		},
		{
			"TRX-9078", TenantPrimaID, BranchBdgID, "TOP-OP-9078", "TOP_OPERATOR", "ESCALATE_AND_PERSIST", "SERTIFIKAT",
			"Approval Memorandum - Produk Sertifikat (SHM/SHGB)", "WAIVE_PELUNASAN",
			"Waive Diskon Denda Pelunasan Dipercepat", "UD Sumber Rejeki Bandung", "305-003-990112", 14500000,
			"Permohonan penghapusan denda keterlambatan 100% untuk pelunasan pokok sekaligus.", "19931201", "Fajar Nugroho (AO Remedial)",
			5, 5, false, false, false, false, nil, true, "REJECTED",
			now.Add(-115 * time.Minute), now.Add(-117 * time.Minute), now.Add(-120 * time.Minute),
		},
	}

	for _, r := range requests {
		var prodCat any = nil
		var prodBadge any = nil
		if r.prodCat != "" {
			prodCat = r.prodCat
			prodBadge = r.prodBadge
		}
		_, err := db.Exec(`
			INSERT INTO auth_requests
				(id, client_id, branch_id, external_ref_id, source_system, sla_policy, product_category, product_badge,
				 tx_code, title, customer_name, account_number, amount, description, maker_nip, maker_name,
				 required_level, target_final_level, is_escalated, is_overdue, require_dual_auth, processed_via_web,
				 web_decision, staging_stopped, status, sla_expires_at, responded_at, created_at)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			ON DUPLICATE KEY UPDATE title = VALUES(title)`,
			r.id, r.clientID, r.branchID, r.extRef, r.source, r.slaPolicy, prodCat, prodBadge,
			r.txCode, r.title, r.custName, r.accNo, r.amount, r.desc, r.makerNip, r.makerName,
			r.reqLevel, r.targetLevel, r.isEscalated, r.isOverdue, r.dualAuth, r.viaWeb,
			r.webDec, r.stagingStopped, r.status, r.expiresAt, r.respondedAt, r.createdAt,
		)
		if err != nil {
			return fmt.Errorf("seed auth_request %s: %w", r.id, err)
		}
	}

	// Credit Analysis details
	credits := []struct {
		reqID                                  string
		proposed, rec, installment, rpc, ltv   float64
		tenor                                  int
		notes                                  string
	}{
		{"TRX-9082", 200000000, 185000000, 7250000, 38.50, 52.00, 36, "Usulan disetujui Analis sebesar Rp 185.000.000 dengan agunan SHM No. 2210."},
		{"TRX-9083", 450000000, 420000000, 15400000, 42.00, 49.40, 36, "Rekomendasi Credit Analyst Rp 420.000.000 • Tenor 36 Bln • RPC 42%."},
		{"TRX-9086", 350000000, 320000000, 15600000, 40.00, 51.60, 24, "Direkomendasikan Rp 320.000.000 dengan agunan SHGB ruko 3 lantai."},
		{"TRX-9078", 18500000, 14500000, 4250000, 35.00, 45.00, 24, "Rekomendasi keringanan denda maksimal Rp 14.500.000."},
	}
	for _, c := range credits {
		_, err := db.Exec(`
			INSERT INTO auth_request_credits
				(request_id, proposed_amount, analyst_rec_amount, tenor_months, monthly_installment, rpc_ratio_pct, ltv_ratio_pct, analyst_notes)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?)
			ON DUPLICATE KEY UPDATE analyst_notes = VALUES(analyst_notes)`,
			c.reqID, c.proposed, c.rec, c.tenor, c.installment, c.rpc, c.ltv, c.notes,
		)
		if err != nil {
			return fmt.Errorf("seed credit %s: %w", c.reqID, err)
		}
	}

	// 4-Category Attachments
	attachments := []struct {
		id, reqID, cat, label, fileName, mime, summary string
		size                                           int64
	}{
		{"66666666-6666-4666-8666-666666666601", "TRX-9081", "IDENTITAS_KTP_KK", "KTP Direktur / Kuasa Penarik", "KTP_Dir_KaryaMandiri.jpg", "image/jpeg", "NIK: 3171011205800001 • Terverifikasi Dukcapil", 1258291},
		{"66666666-6666-4666-8666-666666666602", "TRX-9081", "MEMO_PEMBIAYAAN", "Slip Penarikan & Surat Kuasa", "Slip_Penarikan_9081.pdf", "application/pdf", "Slip Penarikan Teller #01 Cabang Jakarta Pusat", 845120},
		{"66666666-6666-4666-8666-666666666603", "TRX-9083", "IDENTITAS_KTP_KK", "KTP Pemohon (Direktur)", "KTP_Direktur_CV_Baja.jpg", "image/jpeg", "NIK: 3578011508790002 • Terverifikasi Dukcapil", 1450000},
		{"66666666-6666-4666-8666-666666666604", "TRX-9083", "IDENTITAS_KTP_KK", "Kartu Keluarga (KK)", "KK_Direktur_CV_Baja.pdf", "application/pdf", "No. KK 3578010203120004 • Surabaya Timur", 920000},
		{"66666666-6666-4666-8666-666666666605", "TRX-9083", "AGUNAN_SERTIFIKAT", "Sertifikat Hak Milik (SHM)", "SHM_No_1182_Gubeng.pdf", "application/pdf", "SHM No. 1182/Gubeng • LT 240 m² / LB 180 m² • Nilai Taksasi KJPP: Rp 850.000.000", 4200000},
		{"66666666-6666-4666-8666-666666666606", "TRX-9083", "HASIL_SLIK", "Laporan SLIK OJK Debitur & Pengurus", "SLIK_OJK_CV_Baja_Makmur.pdf", "application/pdf", "Kolektibilitas 1 (Lancar) pada 3 Bank • Tidak ada tunggakan kredit aktif", 1900000},
		{"66666666-6666-4666-8666-666666666607", "TRX-9083", "MEMO_PEMBIAYAAN", "Memorandum Komite Kredit (MAK)", "Memo_Komite_Kredit_9083.pdf", "application/pdf", "Rekomendasi Credit Analyst Rp 420.000.000 • Tenor 36 Bln • RPC 42%", 2800000},
		{"66666666-6666-4666-8666-666666666608", "TRX-9086", "IDENTITAS_KTP_KK", "KTP & KK Direksi", "KTP_KK_Sentosa_9086.pdf", "application/pdf", "NIK: 3173012204810009 • Terverifikasi Dukcapil", 1500000},
		{"66666666-6666-4666-8666-666666666609", "TRX-9086", "AGUNAN_SERTIFIKAT", "Sertifikat SHGB No. 409", "SHGB_409_Sentosa.pdf", "application/pdf", "SHGB No. 409 • Nilai Taksasi Rp 620.000.000", 3200000},
		{"66666666-6666-4666-8666-666666666610", "TRX-9086", "HASIL_SLIK", "Hasil SLIK OJK Debitur", "SLIK_Sentosa_9086.pdf", "application/pdf", "Kolektibilitas 1 (Lancar)", 1100000},
		{"66666666-6666-4666-8666-666666666611", "TRX-9086", "MEMO_PEMBIAYAAN", "Memo Komite Kredit #9086", "Memo_Komite_9086.pdf", "application/pdf", "Wajib Dual Authorization (Four-Eyes)", 2400000},
	}
	for _, att := range attachments {
		_, err := db.Exec(`
			INSERT INTO auth_request_attachments
				(id, request_id, doc_category, doc_label, file_name, storage_object_key, mime_type, file_size_bytes, verification_summary, is_verified)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
			ON DUPLICATE KEY UPDATE doc_label = VALUES(doc_label)`,
			att.id, att.reqID, att.cat, att.label, att.fileName, "s3://top-auth-vault/"+att.reqID+"/"+att.fileName, att.mime, att.size, att.summary,
		)
		if err != nil {
			return fmt.Errorf("seed attachment: %w", err)
		}
	}

	// First approver step for TRX-9083 (Dual Auth 1st approver)
	_, _ = db.Exec(`
		INSERT INTO auth_steps (id, request_id, step_type, stage_level, approver_id, approver_nip, approver_name, auth_method, approved_at)
		VALUES ('77777777-7777-4777-8777-777777777701', 'TRX-9083', 'DUAL_AUTH_1', 5, ?, '19850101', 'Hendra Wijaya (Plt. Komite)', 'FINGERPRINT', ?)
		ON DUPLICATE KEY UPDATE approver_name = VALUES(approver_name)`,
		UserAdminID, now.Add(-3*time.Minute),
	)

	// Decisions for historical TRX-9079 & TRX-9078
	_, _ = db.Exec(`
		INSERT INTO auth_decisions (id, request_id, client_id, decision, auth_method, approver_id, approver_nip, approver_name, reject_reason, device_id, ip_address, decided_at)
		VALUES
			('88888888-8888-4888-8888-888888888801', 'TRX-9079', ?, 'APPROVED', 'FINGERPRINT', ?, '19900412', 'Budi Santoso', NULL, 'dev-android-budi', '10.14.20.88', ?),
			('88888888-8888-4888-8888-888888888802', 'TRX-9078', ?, 'REJECTED', 'SECURITY_PIN', ?, '19820817', 'Siti Rahmawati', 'Dokumen bukti pembayaran pokok belum dilampirkan pada berkas pengajuan.', 'dev-ios-pincab', '10.14.22.41', ?)
		ON DUPLICATE KEY UPDATE decision = VALUES(decision)`,
		TenantPrimaID, UserBudiID, now.Add(-52*time.Minute),
		TenantPrimaID, UserPincabID, now.Add(-117*time.Minute),
	)

	// 6. Monitoring EOD, AO Targets, SLA Pipeline, Pastdue Summary
	eodRows := []struct {
		branchID, clientID, status string
		pastCutoff                 bool
		pending                    int
		cash                       float64
	}{
		{BranchJktID, TenantPrimaID, "ALERT_RED", true, 2, 4820500000},
		{BranchSbyID, TenantPrimaID, "IN_PROGRESS", false, 1, 2150000000},
		{BranchBdgID, TenantPrimaID, "CLOSED", false, 0, 1940250000},
		{BranchMdnID, TenantNusantaraID, "ALERT_RED", true, 1, 3110000000},
		{BranchMksID, TenantNusantaraID, "CLOSED", false, 0, 1480000000},
	}
	for _, e := range eodRows {
		_, _ = db.Exec(`
			INSERT INTO monitoring_eod_status (branch_id, client_id, eod_status, cutoff_time, is_past_cutoff, pending_trx_count, cash_balance)
			VALUES (?, ?, ?, '16:00:00', ?, ?, ?)
			ON DUPLICATE KEY UPDATE eod_status = VALUES(eod_status)`,
			e.branchID, e.clientID, e.status, e.pastCutoff, e.pending, e.cash,
		)
	}

	aoRows := []struct {
		clientID, branchID, prod string
		aoCnt, late              int
		achieved, target         float64
	}{
		{TenantPrimaID, BranchJktID, "SERTIFIKAT", 8, 2, 6800000000, 8000000000},
		{TenantPrimaID, BranchSbyID, "SERTIFIKAT", 6, 1, 5200000000, 6000000000},
		{TenantPrimaID, BranchBdgID, "SERTIFIKAT", 4, 0, 3300000000, 4000000000},
		{TenantPrimaID, BranchJktID, "UMI", 12, 3, 2100000000, 2500000000},
		{TenantPrimaID, BranchSbyID, "UMI", 10, 1, 1750000000, 2000000000},
		{TenantPrimaID, BranchBdgID, "UMI", 8, 1, 1200000000, 1500000000},
		{TenantNusantaraID, BranchMdnID, "SERTIFIKAT", 7, 1, 4900000000, 6000000000},
		{TenantNusantaraID, BranchMksID, "UMI", 9, 2, 1450000000, 1800000000},
	}
	for _, a := range aoRows {
		_, _ = db.Exec(`
			INSERT INTO monitoring_ao_targets (id, client_id, branch_id, period_month, product_category, active_ao_count, late_leads_count, achieved_amount, target_amount)
			VALUES (UUID(), ?, ?, '2026-11', ?, ?, ?, ?, ?)
			ON DUPLICATE KEY UPDATE achieved_amount = VALUES(achieved_amount)`,
			a.clientID, a.branchID, a.prod, a.aoCnt, a.late, a.achieved, a.target,
		)
	}

	pipelineRows := []struct {
		clientID, branchID, prod, stage, label string
		active, overdue                        int
	}{
		{TenantPrimaID, BranchJktID, "SERTIFIKAT", "SURVEYOR", "Maks. 2 Hari", 7, 1},
		{TenantPrimaID, BranchJktID, "SERTIFIKAT", "KREDIT_ANALIS_MEMO", "Maks. 2 Hari", 5, 1},
		{TenantPrimaID, BranchJktID, "SERTIFIKAT", "CHECKING_DATA", "Maks. 1 Hari", 4, 0},
		{TenantPrimaID, BranchJktID, "SERTIFIKAT", "APPROVAL_MEMO", "Maks. 1 Hari", 3, 1},
		{TenantPrimaID, BranchSbyID, "SERTIFIKAT", "SURVEYOR", "Maks. 2 Hari", 5, 1},
		{TenantPrimaID, BranchSbyID, "SERTIFIKAT", "KREDIT_ANALIS_MEMO", "Maks. 2 Hari", 4, 0},
		{TenantPrimaID, BranchSbyID, "SERTIFIKAT", "CHECKING_DATA", "Maks. 1 Hari", 3, 0},
		{TenantPrimaID, BranchSbyID, "SERTIFIKAT", "APPROVAL_MEMO", "Maks. 1 Hari", 2, 1},
		{TenantPrimaID, BranchJktID, "UMI", "SURVEYOR", "Maks. 4 Jam", 14, 2},
		{TenantPrimaID, BranchJktID, "UMI", "KREDIT_ANALIS_MEMO", "Maks. 4 Jam", 9, 1},
		{TenantPrimaID, BranchJktID, "UMI", "CHECKING_DATA", "Maks. 2 Jam", 6, 0},
		{TenantPrimaID, BranchJktID, "UMI", "APPROVAL_MEMO", "Maks. 2 Jam", 4, 1},
		{TenantNusantaraID, BranchMdnID, "SERTIFIKAT", "SURVEYOR", "Maks. 2 Hari", 6, 1},
		{TenantNusantaraID, BranchMdnID, "SERTIFIKAT", "APPROVAL_MEMO", "Maks. 1 Hari", 3, 1},
	}
	for _, p := range pipelineRows {
		_, _ = db.Exec(`
			INSERT INTO monitoring_sla_pipeline (id, client_id, branch_id, product_category, pipeline_stage, sla_threshold_label, active_count, overdue_count)
			VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?)
			ON DUPLICATE KEY UPDATE active_count = VALUES(active_count)`,
			p.clientID, p.branchID, p.prod, p.stage, p.label, p.active, p.overdue,
		)
	}

	pastdueRows := []struct {
		clientID, branchID, prod string
		d1, d2, d3               int
		a1, a2, a3, npl          float64
	}{
		{TenantPrimaID, BranchJktID, "SERTIFIKAT", 6, 3, 2, 420000000, 285000000, 210000000, 2.15},
		{TenantPrimaID, BranchSbyID, "SERTIFIKAT", 4, 2, 1, 310000000, 170000000, 115000000, 1.85},
		{TenantPrimaID, BranchBdgID, "SERTIFIKAT", 3, 1, 1, 210000000, 100000000, 70000000, 1.45},
		{TenantPrimaID, BranchJktID, "UMI", 18, 7, 3, 185000000, 72000000, 31000000, 1.92},
		{TenantPrimaID, BranchSbyID, "UMI", 11, 4, 2, 110000000, 42000000, 18000000, 1.60},
		{TenantNusantaraID, BranchMdnID, "SERTIFIKAT", 5, 2, 1, 380000000, 190000000, 95000000, 1.98},
	}
	for _, pd := range pastdueRows {
		_, _ = db.Exec(`
			INSERT INTO monitoring_pastdue_summary
				(id, client_id, branch_id, product_category, dpd_1_30_debtors, dpd_1_30_amount, dpd_31_90_debtors, dpd_31_90_amount, dpd_over_90_debtors, dpd_over_90_amount, npl_ratio)
			VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			ON DUPLICATE KEY UPDATE npl_ratio = VALUES(npl_ratio)`,
			pd.clientID, pd.branchID, pd.prod, pd.d1, pd.a1, pd.d2, pd.a2, pd.d3, pd.a3, pd.npl,
		)
	}

	// 7. Outbox Events (including 1 NEEDS_REVIEW for Manual Re-Trigger demo)
	_, _ = db.Exec(`
		INSERT INTO outbox_events
			(id, client_id, request_id, idempotency_key, target_system, endpoint_path, flg_otorisasi_value, payload_json, status, retry_count, max_retries, http_status_code, last_error_message)
		VALUES
			('99999999-9999-4999-8999-999999999901', ?, 'TRX-9079', '10000000-0000-4000-8000-000000000001', 'CBS', '/cbs/flg_otorisasi/update', 1, '{"request_id":"TRX-9079","flg_otorisasi":1}', 'SENT', 0, 3, '200 OK', NULL),
			('99999999-9999-4999-8999-999999999902', ?, 'TRX-9078', '10000000-0000-4000-8000-000000000002', 'TOP_OPERATOR', '/top-operator/callback/decision', 2, '{"request_id":"TRX-9078","flg_otorisasi":2}', 'NEEDS_REVIEW', 3, 3, '504 Gateway Timeout', 'Timeout menghubungi webhook TOP Operator setelah 3x percobaan')
		ON DUPLICATE KEY UPDATE status = VALUES(status)`,
		TenantPrimaID, TenantPrimaID,
	)

	// 8. CBS Bridge flg_otorisasi pending rows (for live CBS Sync demo)
	_, _ = db.Exec(`
		INSERT INTO flg_otorisasi (kode_cabang, modul, kode_transaksi, no_rekening, nama_nasabah, nominal, pesan_detail, user_maker, otorisasi)
		VALUES
			('JKT-PST', 'DEPOSITO', 'TRANSAKSI_DEP_BREAK', '201-009-112233', 'Ibu Ratna Sari Dewi', 75000000, 'Break Deposito Berjangka 6 Bulan sebelum jatuh tempo untuk biaya berobat.', '19960510', 0),
			('SBY-01', 'TABUNGAN', 'ECOLLECT_TARIK', '102-003-445566', 'Toko Makmur Jaya', 12500000, 'Penarikan agen e-Collect melebihi limit harian agen.', '19970311', 0)
	`)

	// 9. Immutable Audit Logs
	amt1 := 22500000.0
	amt2 := 14500000.0
	amt3 := 185000000.0
	_ = audit.Log(db, audit.Entry{
		ClientID: TenantPrimaID, ActorNIP: "19900412", ActorName: "Budi Santoso", ActorRole: "SUPERVISOR",
		ActionType: "APPROVE", ReferenceID: "TRX-9079", Amount: &amt1, IPAddress: "10.14.20.88",
		DeviceID: "Android Keystore TEE", Details: "Disetujui via Sidik Jari (flg_otorisasi=1)",
	})
	_ = audit.Log(db, audit.Entry{
		ClientID: TenantPrimaID, ActorNIP: "19820817", ActorName: "Siti Rahmawati", ActorRole: "PINCAB",
		ActionType: "REJECT", ReferenceID: "TRX-9078", Amount: &amt2, IPAddress: "10.14.22.41",
		DeviceID: "iOS Secure Enclave", Details: "Ditolak via PIN: Dokumen bukti pembayaran pokok belum dilampirkan.",
	})
	_ = audit.Log(db, audit.Entry{
		ClientID: TenantPrimaID, ActorNIP: "SYSTEM", ActorName: "SLA Evaluator Service", ActorRole: "SYSTEM",
		ActionType: "ESCALATE", ReferenceID: "TRX-9082", Amount: &amt3, IPAddress: "172.16.0.10",
		DeviceID: "SaaS Gateway Node-01", Details: "Eskalasi otomatis SLA terlampaui dari L4 Supervisor ke L5 Pincab",
	})

	log.Println("[SEED] Demo data seeded successfully.")
	return nil
}
