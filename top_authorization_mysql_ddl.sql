-- ============================================================================
-- TOP AUTHORIZATION PLATFORM (MULTI-TENANT) — COMPLETE MYSQL 8.0+ DDL SCRIPT
-- PT Teknologi Operator Prima
-- Versi Skema: v1.1 (Aligned with PRD v1.2, API Contract v1.1 & DB Spec v1.1)
-- ============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `top_authorization_db`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `top_authorization_db`;

-- ============================================================================
-- 1. CORE TENANT & ORGANISASI
-- ============================================================================

CREATE TABLE `clients` (
  `id` CHAR(36) NOT NULL,
  `company_id` VARCHAR(32) NOT NULL COMMENT 'Kode aktivasi perangkat (case-insensitive, e.g. BPR-PRIMA)',
  `name` VARCHAR(150) NOT NULL,
  `is_cbs_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `is_top_operator_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `eod_reminder_time` TIME NOT NULL DEFAULT '16:00:00',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_clients_company_id` (`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `branches` (
  `id` CHAR(36) NOT NULL,
  `client_id` CHAR(36) NOT NULL,
  `branch_code` VARCHAR(20) NOT NULL,
  `branch_name` VARCHAR(120) NOT NULL,
  `region` VARCHAR(80) DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_branches_client_code` (`client_id`, `branch_code`),
  CONSTRAINT `fk_branches_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `client_source_connections` (
  `id` CHAR(36) NOT NULL,
  `client_id` CHAR(36) NOT NULL,
  `source_system` ENUM('CBS', 'TOP_OPERATOR') NOT NULL,
  `connection_type` ENUM('MYSQL', 'POSTGRESQL', 'MSSQL', 'REST_WEBHOOK') NOT NULL,
  `host` VARCHAR(255) NOT NULL,
  `port` INT DEFAULT NULL,
  `db_name` VARCHAR(100) DEFAULT NULL,
  `db_username` VARCHAR(100) DEFAULT NULL,
  `encrypted_secret` TEXT NOT NULL COMMENT 'Password DB / Webhook Secret terenkripsi AES-256-GCM',
  `callback_url` VARCHAR(255) DEFAULT NULL,
  `status` ENUM('ONLINE', 'OFFLINE', 'HIGH_LATENCY') NOT NULL DEFAULT 'ONLINE',
  `last_checked_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_client_source` (`client_id`, `source_system`),
  CONSTRAINT `fk_conn_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 2. MASTER KATALOG TRANSAKSI & RULE ENGINE
-- ============================================================================

CREATE TABLE `client_transaction_types` (
  `id` CHAR(36) NOT NULL,
  `client_id` CHAR(36) NOT NULL,
  `tx_code` VARCHAR(50) NOT NULL,
  `tx_name` VARCHAR(120) NOT NULL,
  `category` ENUM('TABUNGAN', 'DEPOSITO', 'VOID', 'BACKDATE', 'KREDIT') NOT NULL,
  `source_system` ENUM('CBS', 'TOP_OPERATOR') NOT NULL,
  `min_amount_threshold` DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  `require_biometric` TINYINT(1) NOT NULL DEFAULT 1,
  `sla_minutes` INT NOT NULL DEFAULT 15,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_client_tx_code` (`client_id`, `tx_code`),
  CONSTRAINT `fk_tx_types_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 3. IAM, USERS, USER FEDERATION & MATRIKS LIMIT
-- ============================================================================

CREATE TABLE `users` (
  `id` CHAR(36) NOT NULL,
  `client_id` CHAR(36) NOT NULL COMMENT 'Home tenant utama pengguna',
  `nip` VARCHAR(30) NOT NULL,
  `username` VARCHAR(60) NOT NULL,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(120) DEFAULT NULL,
  `phone_number` VARCHAR(25) DEFAULT NULL,
  `password_hash` TEXT NOT NULL COMMENT 'Argon2id password hash',
  `pin_hash` TEXT DEFAULT NULL COMMENT 'Argon2id 6-digit PIN hash (NULL jika belum setup / reset PIN)',
  `role_code` ENUM('MAKER', 'SUPERVISOR', 'PINCAB', 'DIREKSI', 'ADMIN') NOT NULL,
  `hierarchy_level` TINYINT NOT NULL COMMENT '1-3: Maker, 4: Supervisor, 5: Pincab, 6: Direksi',
  `is_2fa_enabled` TINYINT(1) NOT NULL DEFAULT 0,
  `is_biometric_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `ringtone_preference` VARCHAR(30) NOT NULL DEFAULT 'Chime',
  `bound_device_id` VARCHAR(128) DEFAULT NULL,
  `failed_attempts` TINYINT NOT NULL DEFAULT 0,
  `is_locked` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `onesignal_player_id` VARCHAR(100) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_client_nip` (`client_id`, `nip`),
  UNIQUE KEY `uk_users_client_username` (`client_id`, `username`),
  CONSTRAINT `fk_users_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `user_branches` (
  `user_id` CHAR(36) NOT NULL,
  `branch_id` CHAR(36) NOT NULL,
  PRIMARY KEY (`user_id`, `branch_id`),
  CONSTRAINT `fk_ub_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ub_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `user_client_access` (
  `id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `client_id` CHAR(36) NOT NULL,
  `role_code` ENUM('MAKER', 'SUPERVISOR', 'PINCAB', 'DIREKSI', 'ADMIN') NOT NULL,
  `hierarchy_level` TINYINT NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_tenant_access` (`user_id`, `client_id`),
  CONSTRAINT `fk_uca_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_uca_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `auth_limits` (
  `id` CHAR(36) NOT NULL,
  `client_id` CHAR(36) NOT NULL,
  `role_code` ENUM('SUPERVISOR', 'PINCAB', 'DIREKSI') NOT NULL,
  `hierarchy_level` TINYINT NOT NULL,
  `source_system` ENUM('CBS', 'TOP_OPERATOR', 'ALL') NOT NULL DEFAULT 'ALL',
  `max_amount_per_tx` DECIMAL(18,2) NOT NULL COMMENT '0.00 = Unlimited (Tanpa Batas)',
  `max_amount_daily` DECIMAL(18,2) NOT NULL COMMENT '0.00 = Unlimited (Tanpa Batas)',
  `require_dual_auth` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Four-Eyes Principle',
  `description` VARCHAR(255) DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_auth_limits_lookup` (`client_id`, `hierarchy_level`, `source_system`),
  CONSTRAINT `fk_limits_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 4. CORE TRANSACTION, CREDIT DETAILS, ATTACHMENTS & WORKFLOW
-- ============================================================================

CREATE TABLE `auth_requests` (
  `id` VARCHAR(32) NOT NULL COMMENT 'Nomor tiket otorisasi terpusat (e.g. TRX-9083)',
  `client_id` CHAR(36) NOT NULL,
  `branch_id` CHAR(36) NOT NULL,
  `external_ref_id` VARCHAR(100) NOT NULL,
  `source_system` ENUM('CBS', 'TOP_OPERATOR') NOT NULL,
  `tx_code` VARCHAR(50) NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `customer_name` VARCHAR(150) NOT NULL,
  `account_number` VARCHAR(50) NOT NULL,
  `amount` DECIMAL(18,2) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `raw_payload` JSON DEFAULT NULL,
  `maker_nip` VARCHAR(30) NOT NULL,
  `maker_name` VARCHAR(120) NOT NULL,
  `required_level` TINYINT NOT NULL,
  `current_level` TINYINT NOT NULL,
  `is_escalated` TINYINT(1) NOT NULL DEFAULT 0,
  `require_dual_auth` TINYINT(1) NOT NULL DEFAULT 0,
  `status` ENUM('PENDING', 'LOCKED', 'APPROVED', 'REJECTED', 'EXPIRED', 'CBS_SYNC_FAILED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  `locked_by_user_id` CHAR(36) DEFAULT NULL,
  `sla_expires_at` DATETIME NOT NULL,
  `responded_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_requests_client_extref` (`client_id`, `external_ref_id`),
  KEY `idx_requests_queue` (`client_id`, `status`, `sla_expires_at`),
  KEY `idx_requests_branch` (`branch_id`, `status`),
  CONSTRAINT `fk_req_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`),
  CONSTRAINT `fk_req_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `auth_request_credits` (
  `request_id` VARCHAR(32) NOT NULL,
  `proposed_amount` DECIMAL(18,2) NOT NULL COMMENT 'Nominal pengajuan awal debitur',
  `analyst_rec_amount` DECIMAL(18,2) NOT NULL COMMENT 'Nominal rekomendasi Credit Analyst',
  `tenor_months` INT NOT NULL COMMENT 'Tenor pembiayaan (bulan)',
  `monthly_installment` DECIMAL(18,2) NOT NULL COMMENT 'Nominal angsuran per bulan',
  `analyst_notes` TEXT DEFAULT NULL,
  PRIMARY KEY (`request_id`),
  CONSTRAINT `fk_credit_req` FOREIGN KEY (`request_id`) REFERENCES `auth_requests` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `auth_request_attachments` (
  `id` CHAR(36) NOT NULL,
  `request_id` VARCHAR(32) NOT NULL,
  `doc_category` ENUM('DOKUMEN_IDENTITAS', 'DOKUMEN_PENDUKUNG', 'DOKUMEN_AGUNAN') NOT NULL,
  `doc_label` VARCHAR(100) NOT NULL COMMENT 'KTP Pemohon, KTP Pasangan, KTP Kontak Darurat, KK, Foto Rumah, Foto Usaha, Foto Agunan',
  `storage_object_key` TEXT NOT NULL,
  `mime_type` VARCHAR(50) NOT NULL,
  `is_verified` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_attach_req` (`request_id`),
  CONSTRAINT `fk_attach_req` FOREIGN KEY (`request_id`) REFERENCES `auth_requests` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `auth_steps` (
  `id` CHAR(36) NOT NULL,
  `request_id` VARCHAR(32) NOT NULL,
  `step_number` TINYINT NOT NULL COMMENT '1 = Approver Pertama, 2 = Approver Kedua (Dual Auth)',
  `required_level` TINYINT NOT NULL,
  `approver_user_id` CHAR(36) DEFAULT NULL,
  `status` ENUM('WAITING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'WAITING',
  `decided_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_req_step` (`request_id`, `step_number`),
  CONSTRAINT `fk_steps_req` FOREIGN KEY (`request_id`) REFERENCES `auth_requests` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_steps_user` FOREIGN KEY (`approver_user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `auth_decisions` (
  `id` CHAR(36) NOT NULL,
  `request_id` VARCHAR(32) NOT NULL,
  `client_id` CHAR(36) NOT NULL,
  `approver_user_id` CHAR(36) DEFAULT NULL,
  `approver_nip` VARCHAR(30) NOT NULL,
  `decision` ENUM('APPROVED', 'REJECTED', 'AUTO_REJECTED') NOT NULL,
  `auth_method` ENUM('BIOMETRIC', 'PIN', 'SYSTEM_RULE') NOT NULL,
  `reject_reason` TEXT DEFAULT NULL,
  `device_id` VARCHAR(128) DEFAULT NULL,
  `ip_address` VARCHAR(45) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_decisions_req` (`request_id`),
  CONSTRAINT `fk_dec_req` FOREIGN KEY (`request_id`) REFERENCES `auth_requests` (`id`),
  CONSTRAINT `fk_dec_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 5. TRANSACTIONAL OUTBOX & PUSH NOTIFICATIONS
-- ============================================================================

CREATE TABLE `outbox_events` (
  `id` CHAR(36) NOT NULL,
  `client_id` CHAR(36) NOT NULL,
  `request_id` VARCHAR(32) NOT NULL,
  `idempotency_key` CHAR(36) NOT NULL,
  `target_system` ENUM('CBS', 'TOP_OPERATOR') NOT NULL,
  `flg_otorisasi_value` TINYINT NOT NULL COMMENT '1 = Approved, 2 = Rejected',
  `payload_json` JSON NOT NULL,
  `status` ENUM('PENDING', 'RETRYING', 'SENT', 'NEEDS_REVIEW') NOT NULL DEFAULT 'PENDING',
  `retry_count` TINYINT NOT NULL DEFAULT 0,
  `next_retry_at` DATETIME NOT NULL,
  `last_error` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `sent_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_outbox_idempotency` (`idempotency_key`),
  KEY `idx_outbox_worker` (`status`, `next_retry_at`),
  CONSTRAINT `fk_outbox_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`),
  CONSTRAINT `fk_outbox_req` FOREIGN KEY (`request_id`) REFERENCES `auth_requests` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `notification_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_id` CHAR(36) NOT NULL,
  `request_id` VARCHAR(32) NOT NULL,
  `recipient_user_id` CHAR(36) NOT NULL,
  `event_type` ENUM('NEW_REQUEST', 'SLA_ESCALATION', 'EOD_ALERT') NOT NULL,
  `onesignal_msg_id` VARCHAR(100) DEFAULT NULL,
  `delivery_status` ENUM('SENT', 'FAILED') NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notif_req` (`request_id`),
  CONSTRAINT `fk_notif_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 6. GOVERNANCE (DELEGASI, EMERGENCY OVERRIDE & IMMUTABLE AUDIT TRAIL)
-- ============================================================================

CREATE TABLE `user_delegations` (
  `id` CHAR(36) NOT NULL,
  `client_id` CHAR(36) NOT NULL,
  `delegator_user_id` CHAR(36) NOT NULL,
  `delegatee_user_id` CHAR(36) NOT NULL,
  `start_date` DATE NOT NULL,
  `end_date` DATE NOT NULL,
  `reason` VARCHAR(255) NOT NULL,
  `status` ENUM('ACTIVE', 'REVOKED', 'EXPIRED') NOT NULL DEFAULT 'ACTIVE',
  `created_by` CHAR(36) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_delegation_active` (`client_id`, `status`, `start_date`, `end_date`),
  CONSTRAINT `fk_del_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`),
  CONSTRAINT `fk_del_from` FOREIGN KEY (`delegator_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_del_to` FOREIGN KEY (`delegatee_user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `emergency_overrides` (
  `id` CHAR(36) NOT NULL,
  `client_id` CHAR(36) NOT NULL,
  `branch_id` CHAR(36) NOT NULL,
  `override_code` VARCHAR(24) NOT NULL,
  `reason` VARCHAR(255) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `is_used` TINYINT(1) NOT NULL DEFAULT 0,
  `used_at` DATETIME DEFAULT NULL,
  `used_by_nip` VARCHAR(30) DEFAULT NULL,
  `created_by` CHAR(36) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_override_code` (`client_id`, `override_code`),
  CONSTRAINT `fk_ovr_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`),
  CONSTRAINT `fk_ovr_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `audit_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_id` CHAR(36) NOT NULL,
  `actor_nip` VARCHAR(30) NOT NULL,
  `actor_name` VARCHAR(120) NOT NULL,
  `actor_role` VARCHAR(20) NOT NULL,
  `action_type` ENUM('APPROVE', 'REJECT', 'AUTO_REJECT', 'ESCALATE', 'CONFIG_UPDATE', 'OVERRIDE', 'SECURITY_LOCK') NOT NULL,
  `reference_id` VARCHAR(50) DEFAULT NULL,
  `amount` DECIMAL(18,2) DEFAULT NULL,
  `ip_address` VARCHAR(45) NOT NULL,
  `device_id` VARCHAR(128) DEFAULT NULL,
  `details` TEXT NOT NULL,
  `created_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `idx_audit_client_date` (`client_id`, `created_at` DESC),
  KEY `idx_audit_action` (`client_id`, `action_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Trigger Proteksi Immutable Audit Trail (NFR-AUD-02: Append-Only)
DELIMITER $$
CREATE TRIGGER `trg_audit_logs_no_update`
BEFORE UPDATE ON `audit_logs`
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'COMPLIANCE VIOLATION: Tabel audit_logs bersifat immutable dan tidak dapat diubah.';
END$$

CREATE TRIGGER `trg_audit_logs_no_delete`
BEFORE DELETE ON `audit_logs`
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'COMPLIANCE VIOLATION: Tabel audit_logs bersifat immutable dan tidak dapat dihapus.';
END$$
DELIMITER ;

-- ============================================================================
-- 7. MONITORING EKSEKUTIF (EOD, KPI AO & PASTDUE)
-- ============================================================================

CREATE TABLE `monitoring_eod_status` (
  `id` CHAR(36) NOT NULL,
  `client_id` CHAR(36) NOT NULL,
  `branch_id` CHAR(36) NOT NULL,
  `business_date` DATE NOT NULL,
  `eod_status` ENUM('CLOSED', 'IN_PROGRESS', 'PENDING_AUTHORIZATION') NOT NULL DEFAULT 'IN_PROGRESS',
  `pending_auth_count` INT NOT NULL DEFAULT 0,
  `closed_at` DATETIME DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_eod_branch_date` (`branch_id`, `business_date`),
  CONSTRAINT `fk_eod_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_eod_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `monitoring_ao_targets` (
  `id` CHAR(36) NOT NULL,
  `client_id` CHAR(36) NOT NULL,
  `branch_id` CHAR(36) NOT NULL,
  `period_month` CHAR(7) NOT NULL COMMENT 'Format YYYY-MM',
  `total_ao_count` INT NOT NULL DEFAULT 0,
  `overdue_leads_count` INT NOT NULL DEFAULT 0,
  `target_disbursement` DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  `actual_disbursement` DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_ao_branch_period` (`branch_id`, `period_month`),
  CONSTRAINT `fk_ao_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ao_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `monitoring_pastdue_summary` (
  `id` CHAR(36) NOT NULL,
  `client_id` CHAR(36) NOT NULL,
  `branch_id` CHAR(36) NOT NULL,
  `snapshot_date` DATE NOT NULL,
  `pastdue_amount` DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  `pastdue_debtor_count` INT NOT NULL DEFAULT 0,
  `npl_ratio_pct` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_pastdue_branch_date` (`branch_id`, `snapshot_date`),
  CONSTRAINT `fk_pd_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_pd_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 8. TABEL JEMBATAN DATABASE CBS MITRA (flg_otorisasi)
-- ============================================================================

CREATE TABLE `flg_otorisasi` (
  `id_otorisasi` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `kode_cabang` VARCHAR(10) NOT NULL,
  `modul` VARCHAR(30) NOT NULL COMMENT 'TABUNGAN, DEPOSITO, KREDIT, JURNAL',
  `kode_transaksi` VARCHAR(50) NOT NULL,
  `no_rekening` VARCHAR(30) NOT NULL,
  `nama_nasabah` VARCHAR(120) NOT NULL,
  `nominal` DECIMAL(18,2) NOT NULL,
  `pesan_detail` TEXT DEFAULT NULL,
  `user_maker` VARCHAR(30) NOT NULL,
  `otorisasi` TINYINT NOT NULL DEFAULT 0 COMMENT '0 = Pending (Freeze), 1 = Approved, 2 = Rejected',
  `user_approver` VARCHAR(30) DEFAULT NULL,
  `alasan_tolak` VARCHAR(255) DEFAULT NULL,
  `is_polled` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Penanda sudah ditarik oleh Poller Daemon',
  `waktu_input` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `waktu_oto` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id_otorisasi`),
  KEY `idx_flg_poller` (`otorisasi`, `is_polled`, `waktu_input`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;




--Insert
USE `top_authorization_db`;

-- Pastikan variabel @client_id diisi dengan UUID tenant tujuan (misal dari tabel clients)
SET @client_id = (SELECT `id` FROM `clients` WHERE `company_id` = 'BPR-PRIMA' LIMIT 1);

INSERT INTO `client_transaction_types` (
  `id`,
  `client_id`,
  `tx_code`,
  `tx_name`,
  `category`,
  `source_system`,
  `min_amount_threshold`,
  `require_biometric`,
  `sla_minutes`,
  `is_active`
) VALUES
-- 1. Kategori TABUNGAN (CBS)
(UUID(), @client_id, 'TRANSAKSI_TAB',        'Penarikan Tunai Overlimit Tabungan',      'TABUNGAN', 'CBS',          10000000.00, 1, 10, 1),
(UUID(), @client_id, 'ECOLLECT_OPEN',        'Pembukaan Rekening Kolektif (e-Collect)', 'TABUNGAN', 'CBS',                 0.00, 0, 15, 1),
(UUID(), @client_id, 'ECOLLECT_TARIK',       'Penarikan Dana Kolektif (e-Collect)',     'TABUNGAN', 'CBS',           5000000.00, 1, 10, 1),

-- 2. Kategori DEPOSITO (CBS)
(UUID(), @client_id, 'TRANSAKSI_DEP_BREAK',  'Break Deposito Sebelum Jatuh Tempo',      'DEPOSITO', 'CBS',                 0.00, 1, 15, 1),
(UUID(), @client_id, 'TRANSAKSI_DEP_CAIR',   'Pencairan Deposito Jatuh Tempo Overlimit','DEPOSITO', 'CBS',          50000000.00, 0, 15, 1),

-- 3. Kategori PEMBATALAN TRANSAKSI / VOID (CBS)
(UUID(), @client_id, 'BATAL_TRANSAKSI_TAB',  'Pembatalan Transaksi Tabungan (Void)',    'VOID',     'CBS',                 0.00, 1, 10, 1),
(UUID(), @client_id, 'BATAL_TRANSAKSI_DEP',  'Pembatalan Transaksi Deposito (Void)',    'VOID',     'CBS',                 0.00, 1, 10, 1),
(UUID(), @client_id, 'BATAL_TRANSAKSI_KRE',  'Pembatalan Transaksi Angsuran Kredit',    'VOID',     'CBS',                 0.00, 1, 10, 1),
(UUID(), @client_id, 'BATAL_TRANSAKSI_ABA',  'Pembatalan Transaksi Antar Bank (ABA)',   'VOID',     'CBS',                 0.00, 1, 10, 1),
(UUID(), @client_id, 'HAPUS_TRANSAKSI_INV',  'Penghapusan Transaksi Inventaris',        'VOID',     'CBS',                 0.00, 1, 15, 1),
(UUID(), @client_id, 'REPOSTING_JURNAL_KRE', 'Reposting Jurnal Transaksi Kredit',       'VOID',     'CBS',                 0.00, 1, 15, 1),

-- 4. Kategori BACK DATE TRANSAKSI (CBS)
(UUID(), @client_id, 'BACKDATE_TABUNGAN',    'Back Date Transaksi Tabungan',            'BACKDATE', 'CBS',                 0.00, 1, 15, 1),
(UUID(), @client_id, 'BACKDATE_DEPOSITO',    'Back Date Transaksi Deposito',            'BACKDATE', 'CBS',                 0.00, 1, 15, 1),
(UUID(), @client_id, 'BACKDATE_KREDIT',      'Back Date Transaksi Kredit',              'BACKDATE', 'CBS',                 0.00, 1, 15, 1),
(UUID(), @client_id, 'BACKDATE_BANK',        'Back Date Transaksi Kas & Bank',          'BACKDATE', 'CBS',                 0.00, 1, 15, 1),
(UUID(), @client_id, 'BACKDATE_INVENTARIS',  'Back Date Transaksi Inventaris',          'BACKDATE', 'CBS',                 0.00, 1, 15, 1),
(UUID(), @client_id, 'BACKDATE_JURNAL',      'Back Date Jurnal Memorial',               'BACKDATE', 'CBS',                 0.00, 1, 15, 1),

-- 5. Kategori KREDIT & PEMBIAYAAN (TOP Operator)
(UUID(), @client_id, 'APPROVAL_MEMORANDUM',  'Approval Memorandum Komite Kredit',       'KREDIT',   'TOP_OPERATOR',        0.00, 1, 20, 1),
(UUID(), @client_id, 'MEMORANDUM_KREDIT',    'Memorandum Analis Kredit Cabang',         'KREDIT',   'TOP_OPERATOR',        0.00, 1, 20, 1),
(UUID(), @client_id, 'PENYIMPANGAN_REJECT',  'Otorisasi Penyimpangan / Deviasi Kredit', 'KREDIT',   'TOP_OPERATOR',        0.00, 1, 20, 1),
(UUID(), @client_id, 'WAIVE_PELUNASAN',      'Waive Diskon Denda / Pelunasan Kredit',   'KREDIT',   'TOP_OPERATOR',        0.00, 1, 15, 1);



--Insert 
INSERT INTO `clients` (
  `id`,
  `company_id`,
  `name`,
  `is_cbs_enabled`,
  `is_top_operator_enabled`,
  `eod_reminder_time`,
  `is_active`
) VALUES
(UUID(), 'BPR-PRIMA',     'PT BPR Prima Utama',     1, 1, '16:00:00', 1),
(UUID(), 'BPR-NUSANTARA', 'PT BPR Nusantara Jaya',  1, 1, '16:00:00', 1);