package seed

import (
	"database/sql"
	"fmt"
	"log"
	"time"
)

// EnsureMonitoringExtras creates (if missing) and seeds the 4 tables backing the
// "Aktivitas AO by Produk" and "Early Warning" monitoring pillars. Unlike
// EnsureDemoData, each table is seeded independently (idempotent per table) so
// it still runs on a database that was already seeded before these tables existed.
func EnsureMonitoringExtras(db *sql.DB) error {
	if err := ensureMonitoringExtrasSchema(db); err != nil {
		return fmt.Errorf("monitoring extras schema: %w", err)
	}
	if err := ensureColumn(db, "monitoring_early_warning_arrears", "product_category", "VARCHAR(20) NOT NULL DEFAULT 'SERTIFIKAT'"); err != nil {
		return fmt.Errorf("add product_category to monitoring_early_warning_arrears: %w", err)
	}
	if err := ensureColumn(db, "monitoring_early_warning_jtp", "product_category", "VARCHAR(20) NOT NULL DEFAULT 'SERTIFIKAT'"); err != nil {
		return fmt.Errorf("add product_category to monitoring_early_warning_jtp: %w", err)
	}
	if err := seedAOLeads(db); err != nil {
		return fmt.Errorf("seed monitoring_ao_leads: %w", err)
	}
	if err := seedEarlyWarningArrears(db); err != nil {
		return fmt.Errorf("seed monitoring_early_warning_arrears: %w", err)
	}
	if err := seedEarlyWarningJtp(db); err != nil {
		return fmt.Errorf("seed monitoring_early_warning_jtp: %w", err)
	}
	if err := seedEarlyWarningDeposito(db); err != nil {
		return fmt.Errorf("seed monitoring_early_warning_deposito: %w", err)
	}
	return nil
}

func ensureMonitoringExtrasSchema(db *sql.DB) error {
	stmts := []string{
		`CREATE TABLE IF NOT EXISTS monitoring_ao_leads (
			id VARCHAR(20) NOT NULL,
			client_id CHAR(36) NOT NULL,
			branch_id CHAR(36) NOT NULL,
			product_category VARCHAR(20) NOT NULL,
			application_type VARCHAR(10) NOT NULL,
			status VARCHAR(20) NOT NULL,
			debtor_name VARCHAR(150) NOT NULL,
			ao_name VARCHAR(120) NOT NULL,
			ao_nip VARCHAR(30) NOT NULL,
			amount DECIMAL(18,2) NOT NULL,
			aging_label VARCHAR(60) NOT NULL,
			submitted_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
			PRIMARY KEY (id),
			KEY idx_mon_ao_leads_scope (client_id, branch_id, product_category),
			CONSTRAINT fk_mon_ao_leads_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
			CONSTRAINT fk_mon_ao_leads_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE
		) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

		`CREATE TABLE IF NOT EXISTS monitoring_early_warning_arrears (
			id VARCHAR(20) NOT NULL,
			client_id CHAR(36) NOT NULL,
			branch_id CHAR(36) NOT NULL,
			debtor_name VARCHAR(150) NOT NULL,
			account_number VARCHAR(50) NOT NULL,
			ao_name VARCHAR(120) NOT NULL,
			kol_level VARCHAR(10) NOT NULL,
			dpd_days INT NOT NULL,
			arrears_amount DECIMAL(18,2) NOT NULL,
			outstanding_amount DECIMAL(18,2) NOT NULL,
			principal_due DECIMAL(18,2) NOT NULL,
			interest_due DECIMAL(18,2) NOT NULL,
			due_date DATE NOT NULL,
			product_name VARCHAR(150) NOT NULL,
			product_category VARCHAR(20) NOT NULL DEFAULT 'SERTIFIKAT',
			PRIMARY KEY (id),
			KEY idx_mon_ew_arrears_scope (client_id, branch_id),
			CONSTRAINT fk_mon_ew_arrears_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
			CONSTRAINT fk_mon_ew_arrears_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE
		) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

		`CREATE TABLE IF NOT EXISTS monitoring_early_warning_jtp (
			id VARCHAR(20) NOT NULL,
			client_id CHAR(36) NOT NULL,
			branch_id CHAR(36) NOT NULL,
			debtor_name VARCHAR(150) NOT NULL,
			account_number VARCHAR(50) NOT NULL,
			facility_name VARCHAR(150) NOT NULL,
			ao_name VARCHAR(120) NOT NULL,
			start_date DATE NOT NULL,
			due_date DATE NOT NULL,
			plafon_amount DECIMAL(18,2) NOT NULL,
			outstanding_amount DECIMAL(18,2) NOT NULL,
			product_category VARCHAR(20) NOT NULL DEFAULT 'SERTIFIKAT',
			PRIMARY KEY (id),
			KEY idx_mon_ew_jtp_scope (client_id, branch_id),
			CONSTRAINT fk_mon_ew_jtp_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
			CONSTRAINT fk_mon_ew_jtp_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE
		) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

		`CREATE TABLE IF NOT EXISTS monitoring_early_warning_deposito (
			id VARCHAR(20) NOT NULL,
			client_id CHAR(36) NOT NULL,
			branch_id CHAR(36) NOT NULL,
			customer_name VARCHAR(150) NOT NULL,
			bilyet_number VARCHAR(50) NOT NULL,
			tenor_label VARCHAR(30) NOT NULL,
			open_date DATE NOT NULL,
			due_date DATE NOT NULL,
			principal_amount DECIMAL(18,2) NOT NULL,
			rate_label VARCHAR(30) NOT NULL,
			rollover_instruction VARCHAR(20) NOT NULL,
			PRIMARY KEY (id),
			KEY idx_mon_ew_deposito_scope (client_id, branch_id),
			CONSTRAINT fk_mon_ew_deposito_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
			CONSTRAINT fk_mon_ew_deposito_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE
		) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
	}
	for _, s := range stmts {
		if _, err := db.Exec(s); err != nil {
			return err
		}
	}
	return nil
}

// ensureColumn adds `column` to `table` if it doesn't exist yet, so a column added to
// the Go schema here also lands on a database that was created before this column existed
// (CREATE TABLE IF NOT EXISTS is a no-op once the table already exists).
func ensureColumn(db *sql.DB, table, column, definition string) error {
	var cnt int
	if err := db.QueryRow(
		`SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
		table, column,
	).Scan(&cnt); err != nil {
		return err
	}
	if cnt > 0 {
		return nil
	}
	_, err := db.Exec(fmt.Sprintf("ALTER TABLE %s ADD COLUMN %s %s", table, column, definition))
	return err
}

func tableEmpty(db *sql.DB, table string) (bool, error) {
	var count int
	if err := db.QueryRow(`SELECT COUNT(*) FROM ` + table).Scan(&count); err != nil {
		return false, err
	}
	return count == 0, nil
}

func seedAOLeads(db *sql.DB) error {
	// Upserted unconditionally (not gated by tableEmpty): each row is keyed by its
	// own id via ON DUPLICATE KEY UPDATE, so it is safe to re-run even after the
	// table already has rows from a previous startup, and new rows added to this
	// list later (e.g. a new status/lead) still get inserted.
	log.Println("[SEED] Seeding monitoring_ao_leads...")

	now := time.Now()
	type lead struct {
		id, clientID, branchID, prod, appType, status, debtor, aoName, aoNip, aging string
		amount                                                                      float64
		daysAgo                                                                     int
	}
	rows := []lead{
		// --- Tenant Prima: Produk Sertifikat ---
		{"SRT-101", TenantPrimaID, BranchJktID, "SERTIFIKAT", "NEW", "APPROVE", "PT Parahyangan Logistik", "Budi Santoso", "AO-014", "Selesai (2j 10m)", 750000000, 1},
		{"SRT-102", TenantPrimaID, BranchJktID, "SERTIFIKAT", "RO", "APPROVE", "CV Bandung Raya Tekstil", "Budi Santoso", "AO-014", "Selesai (2j 45m)", 550000000, 2},
		{"SRT-103", TenantPrimaID, BranchJktID, "SERTIFIKAT", "NEW", "SURVEY", "H. Rahmat Hidayat", "Budi Santoso", "AO-014", "1 Hari", 400000000, 0},
		{"SRT-104", TenantPrimaID, BranchSbyID, "SERTIFIKAT", "RO", "APPROVE", "PT Agro Sukabumi Lestari", "Dewi Lestari", "AO-021", "Selesai (1j 50m)", 620000000, 3},
		{"SRT-105", TenantPrimaID, BranchSbyID, "SERTIFIKAT", "NEW", "SURVEY", "CV Berkah Mandiri", "Dewi Lestari", "AO-021", "1 Hari", 320000000, 1},
		{"SRT-106", TenantPrimaID, BranchSbyID, "SERTIFIKAT", "NEW", "REJECTED", "UD Sumber Rejeki", "Dewi Lestari", "AO-021", "Ditolak (SLIK)", 220000000, 8},
		{"SRT-107", TenantPrimaID, BranchBdgID, "SERTIFIKAT", "NEW", "APPROVE", "PT Pakuan Nusantara", "Ahmad Fauzi", "AO-009", "Selesai (3j 05m)", 580000000, 5},
		{"SRT-108", TenantPrimaID, BranchBdgID, "SERTIFIKAT", "RO", "SURVEY", "CV Surya Kencana Bogor", "Ahmad Fauzi", "AO-009", "1 Hari", 310000000, 0},
		{"SRT-109", TenantPrimaID, BranchBdgID, "SERTIFIKAT", "NEW", "REJECTED", "Bpk. Cecep Supriatna", "Ahmad Fauzi", "AO-009", "Ditolak (Agunan)", 185000000, 12},
		{"SRT-110", TenantPrimaID, BranchJktID, "SERTIFIKAT", "RO", "APPROVE", "CV Cimahi Industri Mandiri", "Reza Pratama", "AO-018", "Selesai (2j 20m)", 490000000, 18},
		{"SRT-111", TenantPrimaID, BranchJktID, "SERTIFIKAT", "NEW", "SURVEY", "Klinik Sehat Cimahi", "Reza Pratama", "AO-018", "2 Hari", 360000000, 2},
		{"SRT-112", TenantPrimaID, BranchSbyID, "SERTIFIKAT", "NEW", "APPROVE", "PT Intan Garut Sejahtera", "Siti Aminah", "AO-011", "Selesai (2j 40m)", 440000000, 25},
		{"SRT-113", TenantPrimaID, BranchSbyID, "SERTIFIKAT", "RO", "APPROVE", "CV Priangan Kulit", "Siti Aminah", "AO-011", "Selesai (2j 00m)", 390000000, 40},
		{"SRT-114", TenantPrimaID, BranchJktID, "SERTIFIKAT", "NEW", "PROSPECT", "Bpk. Yusuf Maulana", "Reza Pratama", "AO-018", "Baru Ditambahkan", 420000000, 0},
		{"SRT-115", TenantPrimaID, BranchBdgID, "SERTIFIKAT", "RO", "PROSPECT", "CV Garut Tani Makmur", "Ahmad Fauzi", "AO-009", "Menunggu Kontak AO", 275000000, 1},

		// --- Tenant Prima: Produk UMI ---
		{"UMI-201", TenantPrimaID, BranchJktID, "UMI", "RO", "APPROVE", "Warung Sembako Barokah", "Siti Aminah", "AO-011", "Selesai", 15000000, 1},
		{"UMI-202", TenantPrimaID, BranchJktID, "UMI", "NEW", "APPROVE", "Kedai Kopi Ibu Euis", "Siti Aminah", "AO-011", "Selesai", 10000000, 2},
		{"UMI-203", TenantPrimaID, BranchJktID, "UMI", "NEW", "PP1", "Penjahit Rumahan Melati", "Siti Aminah", "AO-011", "4 Jam", 8000000, 0},
		{"UMI-204", TenantPrimaID, BranchJktID, "UMI", "RO", "PP2", "Toko Kelontong Pak Ujang", "Siti Aminah", "AO-011", "6 Jam", 12000000, 0},
		{"UMI-205", TenantPrimaID, BranchSbyID, "UMI", "NEW", "SURVEY", "Usaha Kue Basah Neng Lilis", "Dewi Lestari", "AO-021", "1 Hari", 7500000, 1},
		{"UMI-206", TenantPrimaID, BranchSbyID, "UMI", "RO", "APPROVE", "Bengkel Motor Cahaya", "Dewi Lestari", "AO-021", "Selesai", 15000000, 3},
		{"UMI-207", TenantPrimaID, BranchSbyID, "UMI", "NEW", "REJECTED", "Pedagang Sayur Pasar Pelita", "Dewi Lestari", "AO-021", "Ditolak (Domisili)", 5000000, 6},
		{"UMI-208", TenantPrimaID, BranchBdgID, "UMI", "NEW", "APPROVE", "Konveksi Rumahan Pajajaran", "Ahmad Fauzi", "AO-009", "Selesai", 10000000, 9},
		{"UMI-209", TenantPrimaID, BranchBdgID, "UMI", "RO", "PP2", "Warung Nasi Ibu Yanti", "Ahmad Fauzi", "AO-009", "5 Jam", 14000000, 0},
		{"UMI-210", TenantPrimaID, BranchBdgID, "UMI", "NEW", "PP1", "Barbershop Mini Bogor", "Ahmad Fauzi", "AO-009", "3 Jam", 7000000, 0},
		{"UMI-211", TenantPrimaID, BranchJktID, "UMI", "NEW", "APPROVE", "Warung Kuliner Cimahi", "Reza Pratama", "AO-018", "Selesai", 10000000, 14},
		{"UMI-212", TenantPrimaID, BranchJktID, "UMI", "RO", "PP1", "Kios Sembako Alun-Alun", "Reza Pratama", "AO-018", "2 Jam", 12500000, 0},
		{"UMI-213", TenantPrimaID, BranchJktID, "UMI", "NEW", "REJECTED", "Penjual Aksesoris Pasar Atas", "Reza Pratama", "AO-018", "Ditolak (Usaha <6 bln)", 6000000, 20},
		{"UMI-214", TenantPrimaID, BranchSbyID, "UMI", "RO", "APPROVE", "Agen Gas & Galon Garut", "Budi Santoso", "AO-014", "Selesai", 15000000, 30},
		{"UMI-215", TenantPrimaID, BranchSbyID, "UMI", "NEW", "SURVEY", "Usaha Dodol Garut Mandiri", "Budi Santoso", "AO-014", "1 Hari", 8500000, 1},
		{"UMI-216", TenantPrimaID, BranchJktID, "UMI", "NEW", "PROSPECT", "Toko Roti Keliling Pak Asep", "Siti Aminah", "AO-011", "Baru Ditambahkan", 6500000, 0},
		{"UMI-217", TenantPrimaID, BranchBdgID, "UMI", "RO", "PROSPECT", "Laundry Kiloan Pajajaran", "Ahmad Fauzi", "AO-009", "Menunggu Kontak AO", 9000000, 1},

		// --- Tenant Nusantara ---
		{"SRT-301", TenantNusantaraID, BranchMdnID, "SERTIFIKAT", "NEW", "APPROVE", "PT Medan Agro Lestari", "Taufik Hidayat", "AO-031", "Selesai (2j 30m)", 480000000, 2},
		{"SRT-302", TenantNusantaraID, BranchMdnID, "SERTIFIKAT", "RO", "SURVEY", "CV Deli Serdang Makmur", "Taufik Hidayat", "AO-031", "1 Hari", 260000000, 0},
		{"SRT-303", TenantNusantaraID, BranchMksID, "SERTIFIKAT", "NEW", "REJECTED", "UD Sulawesi Timur Jaya", "Andi Pratiwi", "AO-042", "Ditolak (Agunan)", 150000000, 10},
		{"UMI-401", TenantNusantaraID, BranchMdnID, "UMI", "NEW", "APPROVE", "Warung Soto Medan Senja", "Andi Pratiwi", "AO-042", "Selesai", 9000000, 3},
		{"UMI-402", TenantNusantaraID, BranchMksID, "UMI", "RO", "PP1", "Toko Kain Somba Opu", "Taufik Hidayat", "AO-031", "3 Jam", 11000000, 0},
		{"UMI-403", TenantNusantaraID, BranchMksID, "UMI", "NEW", "SURVEY", "Usaha Coto Makassar Pak Daeng", "Andi Pratiwi", "AO-042", "1 Hari", 7500000, 1},
		{"SRT-304", TenantNusantaraID, BranchMdnID, "SERTIFIKAT", "NEW", "PROSPECT", "PT Deli Agro Sentosa", "Taufik Hidayat", "AO-031", "Baru Ditambahkan", 230000000, 0},
		{"UMI-404", TenantNusantaraID, BranchMksID, "UMI", "NEW", "PROSPECT", "Warung Konro Pallubasa", "Andi Pratiwi", "AO-042", "Menunggu Kontak AO", 6000000, 0},
	}

	for _, r := range rows {
		_, err := db.Exec(`
			INSERT INTO monitoring_ao_leads
				(id, client_id, branch_id, product_category, application_type, status, debtor_name, ao_name, ao_nip, amount, aging_label, submitted_at)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			ON DUPLICATE KEY UPDATE status = VALUES(status)`,
			r.id, r.clientID, r.branchID, r.prod, r.appType, r.status, r.debtor, r.aoName, r.aoNip, r.amount, r.aging,
			now.AddDate(0, 0, -r.daysAgo),
		)
		if err != nil {
			return err
		}
	}
	return nil
}

func seedEarlyWarningArrears(db *sql.DB) error {
	// Upserted unconditionally so a product_category added to an existing row, or a
	// new row added to this list later, still lands on a database seeded before.
	log.Println("[SEED] Seeding monitoring_early_warning_arrears...")

	now := time.Now()
	type arrear struct {
		id, clientID, branchID, debtor, account, ao, kol, product, prodCat string
		dpd                                                                 int
		arrears, outstanding, principalDue, interestDue                     float64
	}
	rows := []arrear{
		{"EW-M1", TenantPrimaID, BranchJktID, "CV Prima Tekstil Bandung", "301-0019284-04", "Budi Santoso", "Kol 2", "Kredit Modal Kerja (Sertifikat)", "SERTIFIKAT", 18, 14800000, 380000000, 11200000, 3600000},
		{"EW-M2", TenantPrimaID, BranchJktID, "Warung Sembako Barokah", "305-0091234-02", "Siti Aminah", "Kol 2", "Pembiayaan UMI", "UMI", 26, 2450000, 8500000, 2100000, 350000},
		{"EW-M3", TenantPrimaID, BranchSbyID, "UD Maju Jaya Abadi", "301-0048192-01", "Dewi Lestari", "Kol 3", "Kredit Modal Kerja (Sertifikat)", "SERTIFIKAT", 47, 32500000, 420000000, 25000000, 7500000},
		{"EW-M4", TenantPrimaID, BranchBdgID, "H. Dedi Kurniawan", "302-0088412-01", "Ahmad Fauzi", "Kol 4", "Kredit Investasi (Sertifikat)", "SERTIFIKAT", 94, 54200000, 295000000, 42000000, 12200000},
		{"EW-M5", TenantPrimaID, BranchJktID, "Toko Bangunan Harapan Cimahi", "301-0077215-01", "Reza Pratama", "Kol 2", "Kredit Modal Kerja (Sertifikat)", "SERTIFIKAT", 21, 18500000, 260000000, 14000000, 4500000},
		{"EW-M6", TenantNusantaraID, BranchMdnID, "CV Deli Serdang Makmur", "401-0022198-01", "Taufik Hidayat", "Kol 3", "Kredit Modal Kerja (Sertifikat)", "SERTIFIKAT", 38, 21000000, 300000000, 16500000, 5200000},
		{"EW-M7", TenantPrimaID, BranchSbyID, "Usaha Kue Basah Neng Lilis", "305-0098821-01", "Dewi Lestari", "Kol 2", "Pembiayaan UMI", "UMI", 15, 1100000, 6200000, 950000, 150000},
		{"EW-M8", TenantPrimaID, BranchBdgID, "Warung Nasi Ibu Yanti", "305-0077651-02", "Ahmad Fauzi", "Kol 3", "Pembiayaan UMI", "UMI", 34, 1850000, 9800000, 1500000, 350000},
	}
	for _, r := range rows {
		dueDate := now.AddDate(0, 0, -r.dpd/2)
		_, err := db.Exec(`
			INSERT INTO monitoring_early_warning_arrears
				(id, client_id, branch_id, debtor_name, account_number, ao_name, kol_level, dpd_days, arrears_amount, outstanding_amount, principal_due, interest_due, due_date, product_name, product_category)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			ON DUPLICATE KEY UPDATE dpd_days = VALUES(dpd_days), product_category = VALUES(product_category)`,
			r.id, r.clientID, r.branchID, r.debtor, r.account, r.ao, r.kol, r.dpd, r.arrears, r.outstanding, r.principalDue, r.interestDue, dueDate, r.product, r.prodCat,
		)
		if err != nil {
			return err
		}
	}
	return nil
}

func seedEarlyWarningJtp(db *sql.DB) error {
	// Upserted unconditionally so a product_category added to an existing row, or a
	// new row added to this list later, still lands on a database seeded before.
	log.Println("[SEED] Seeding monitoring_early_warning_jtp...")

	now := time.Now()
	type jtp struct {
		id, clientID, branchID, debtor, account, facility, ao, prodCat string
		startDaysAgo, dueDaysAhead                                     int
		plafon, outstanding                                            float64
	}
	rows := []jtp{
		{"EW-J1", TenantPrimaID, BranchJktID, "PT Parahyangan Logistik", "301-0055120-01", "Kredit Modal Kerja (Sertifikat)", "Budi Santoso", "SERTIFIKAT", 365, 1, 750000000, 650000000},
		{"EW-J2", TenantPrimaID, BranchSbyID, "Ibu Hj. Fatimah Zahra", "305-0041298-01", "Pembiayaan UMI Reguler", "Siti Aminah", "UMI", 180, 3, 15000000, 12500000},
		{"EW-J3", TenantPrimaID, BranchBdgID, "CV Surya Kencana Bogor", "301-0061290-02", "Kredit Investasi (Sertifikat)", "Ahmad Fauzi", "SERTIFIKAT", 730, 5, 450000000, 340000000},
		{"EW-J4", TenantPrimaID, BranchJktID, "CV Priangan Kulit Garut", "301-0033812-03", "Kredit Modal Kerja (Sertifikat)", "Reza Pratama", "SERTIFIKAT", 365, 7, 250000000, 185000000},
		{"EW-J5", TenantNusantaraID, BranchMdnID, "PT Medan Agro Lestari", "401-0055210-01", "Kredit Modal Kerja (Sertifikat)", "Taufik Hidayat", "SERTIFIKAT", 365, 4, 480000000, 360000000},
		{"EW-J6", TenantPrimaID, BranchJktID, "Penjahit Rumahan Melati", "305-0066210-01", "Pembiayaan UMI Reguler", "Siti Aminah", "UMI", 180, 2, 8000000, 6500000},
		{"EW-J7", TenantPrimaID, BranchBdgID, "Barbershop Mini Bogor", "305-0071120-02", "Pembiayaan UMI Reguler", "Ahmad Fauzi", "UMI", 180, 6, 7000000, 5800000},
	}
	for _, r := range rows {
		startDate := now.AddDate(0, 0, -r.startDaysAgo)
		dueDate := now.AddDate(0, 0, r.dueDaysAhead)
		_, err := db.Exec(`
			INSERT INTO monitoring_early_warning_jtp
				(id, client_id, branch_id, debtor_name, account_number, facility_name, ao_name, start_date, due_date, plafon_amount, outstanding_amount, product_category)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			ON DUPLICATE KEY UPDATE due_date = VALUES(due_date), product_category = VALUES(product_category)`,
			r.id, r.clientID, r.branchID, r.debtor, r.account, r.facility, r.ao, startDate, dueDate, r.plafon, r.outstanding, r.prodCat,
		)
		if err != nil {
			return err
		}
	}
	return nil
}

func seedEarlyWarningDeposito(db *sql.DB) error {
	empty, err := tableEmpty(db, "monitoring_early_warning_deposito")
	if err != nil || !empty {
		return err
	}
	log.Println("[SEED] Seeding monitoring_early_warning_deposito...")

	now := time.Now()
	type dep struct {
		id, clientID, branchID, customer, bilyet, tenor, rate, rollover string
		openDaysAgo, dueDaysAhead                                       int
		principal                                                       float64
	}
	rows := []dep{
		{"EW-D1", TenantPrimaID, BranchJktID, "Dr. Hendra Kusuma, Sp.PD", "DEP-2026-008912", "3 Bulan", "5,75% p.a.", "Non-ARO", 90, 1, 1500000000},
		{"EW-D2", TenantPrimaID, BranchSbyID, "Yayasan Pendidikan Al-Hikmah", "DEP-2026-009104", "6 Bulan", "6,00% p.a.", "ARO", 180, 2, 1200000000},
		{"EW-D3", TenantPrimaID, BranchBdgID, "PT Pakuan Nusantara", "DEP-2026-007741", "1 Bulan", "5,50% p.a.", "Non-ARO", 30, 4, 850000000},
		{"EW-D4", TenantPrimaID, BranchJktID, "Koperasi Karyawan Sejahtera", "DEP-2026-008119", "3 Bulan", "5,75% p.a.", "ARO", 90, 6, 650000000},
		{"EW-D5", TenantNusantaraID, BranchMksID, "H. Andi Baso Makassar", "DEP-2026-007920", "6 Bulan", "6,10% p.a.", "ARO", 180, 3, 700000000},
	}
	for _, r := range rows {
		openDate := now.AddDate(0, 0, -r.openDaysAgo)
		dueDate := now.AddDate(0, 0, r.dueDaysAhead)
		_, err := db.Exec(`
			INSERT INTO monitoring_early_warning_deposito
				(id, client_id, branch_id, customer_name, bilyet_number, tenor_label, open_date, due_date, principal_amount, rate_label, rollover_instruction)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			ON DUPLICATE KEY UPDATE due_date = VALUES(due_date)`,
			r.id, r.clientID, r.branchID, r.customer, r.bilyet, r.tenor, openDate, dueDate, r.principal, r.rate, r.rollover,
		)
		if err != nil {
			return err
		}
	}
	return nil
}
