package seed

import (
	"database/sql"
	"fmt"
	"log"
)

// EnsureExternalEmployees creates (if missing) and seeds the staging table that
// simulates pulling an employee/user candidate list from CBS or TOP Operator —
// the source Admin Console's "Tambah User" flow picks from, instead of free
// text, so every new pejabat account is traceable to a real source-system NIP.
func EnsureExternalEmployees(db *sql.DB) error {
	if _, err := db.Exec(`
		CREATE TABLE IF NOT EXISTS external_employee_directory (
			id VARCHAR(20) NOT NULL,
			client_id CHAR(36) NOT NULL,
			source_system VARCHAR(20) NOT NULL,
			source_user_id VARCHAR(60) NOT NULL,
			nip VARCHAR(30) NOT NULL,
			full_name VARCHAR(150) NOT NULL,
			branch_id CHAR(36) NOT NULL,
			suggested_role VARCHAR(20) NOT NULL,
			suggested_level INT NOT NULL,
			PRIMARY KEY (id),
			KEY idx_ext_emp_scope (client_id, source_system),
			CONSTRAINT fk_ext_emp_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
			CONSTRAINT fk_ext_emp_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE
		) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`); err != nil {
		return fmt.Errorf("external_employee_directory schema: %w", err)
	}

	// Safe migration for existing databases created before source_user_id existed
	var colCount int
	_ = db.QueryRow(`
		SELECT COUNT(*) FROM information_schema.COLUMNS
		WHERE TABLE_SCHEMA = DATABASE()
		  AND TABLE_NAME = 'external_employee_directory'
		  AND COLUMN_NAME = 'source_user_id'`).Scan(&colCount)
	if colCount == 0 {
		if _, err := db.Exec(`ALTER TABLE external_employee_directory ADD COLUMN source_user_id VARCHAR(60) NOT NULL DEFAULT '' AFTER source_system`); err != nil {
			return fmt.Errorf("external_employee_directory alter source_user_id: %w", err)
		}
	}

	log.Println("[SEED] Seeding external_employee_directory...")
	type candidate struct {
		id, clientID, source, sourceUserID, nip, fullName, branchID, role string
		level                                                             int
	}
	rows := []candidate{
		// --- Tenant Prima: candidates pulled from CBS (GET /cbs/api/v1/users) ---
		{"EXT-C01", TenantPrimaID, "CBS", "agus.cbs", "19930304", "Agus Setiawan", BranchJktID, "SUPERVISOR", 4},
		{"EXT-C02", TenantPrimaID, "CBS", "maya.cbs", "19880715", "Maya Puspita", BranchSbyID, "SUPERVISOR", 4},
		{"EXT-C03", TenantPrimaID, "CBS", "ratna.cbs", "19760909", "Hj. Ratna Dewi", BranchBdgID, "PINCAB", 5},
		// --- Tenant Prima: candidates pulled from TOP Operator (GET /top-operator/api/v1/users) ---
		{"EXT-T01", TenantPrimaID, "TOP_OPERATOR", "wahyu.top", "19800101", "Wahyu Kurniawan", BranchJktID, "PINCAB", 5},
		{"EXT-T02", TenantPrimaID, "TOP_OPERATOR", "dian.top", "19821212", "Dian Lestari", BranchSbyID, "DIREKSI", 6},
		{"EXT-T03", TenantPrimaID, "TOP_OPERATOR", "rudi.top", "19950505", "Rudi Hartono", BranchBdgID, "SUPERVISOR", 4},
		// --- Tenant Nusantara: CBS ---
		{"EXT-C04", TenantNusantaraID, "CBS", "fajar.cbs", "19911122", "Fajar Nugroho", BranchMdnID, "SUPERVISOR", 4},
		{"EXT-C05", TenantNusantaraID, "CBS", "indah.cbs", "19850606", "Indah Permatasari", BranchMksID, "PINCAB", 5},
		// --- Tenant Nusantara: TOP Operator ---
		{"EXT-T04", TenantNusantaraID, "TOP_OPERATOR", "yusuf.top", "19870808", "Yusuf Ramadhan", BranchMdnID, "PINCAB", 5},
		{"EXT-T05", TenantNusantaraID, "TOP_OPERATOR", "nurul.top", "19930909", "Nurul Hidayah", BranchMksID, "DIREKSI", 6},
	}
	for _, r := range rows {
		if _, err := db.Exec(`
			INSERT INTO external_employee_directory (id, client_id, source_system, source_user_id, nip, full_name, branch_id, suggested_role, suggested_level)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
			ON DUPLICATE KEY UPDATE source_user_id = VALUES(source_user_id), full_name = VALUES(full_name)`,
			r.id, r.clientID, r.source, r.sourceUserID, r.nip, r.fullName, r.branchID, r.role, r.level,
		); err != nil {
			return err
		}
	}
	return nil
}
