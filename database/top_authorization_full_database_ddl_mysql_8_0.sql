-- ============================================================================
-- PT TEKNOLOGI OPERATOR PRIMA — TOP AUTHORIZATION PLATFORM (MULTI-TENANT)
-- FULL DATABASE DDL SPECIFICATION FOR MYSQL 8.0+
-- Kode Dokumen : DB-SPEC-TOP-AUTH-2026-v1.2 (MySQL Edition)
-- Standar      : InnoDB, utf8mb4_unicode_ci, Row-Level Multi-Tenant (client_id),
--                Brute-Force Protection (5x Login / 3x PIN), SLA Policies,
--                Dual-Channel Sync, Monitoring Produk (Sertifikat vs UMI),
--                & Immutable Append-Only Audit Trail Triggers
-- ============================================================================

CREATE DATABASE IF NOT EXISTS top_authorization_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE top_authorization_db;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================================
-- CLEANUP EXISTING OBJECTS (REVERSE DEPENDENCY ORDER)
-- ============================================================================
DROP TRIGGER IF EXISTS trg_immutable_audit_logs_update;
DROP TRIGGER IF EXISTS trg_immutable_audit_logs_delete;

DROP TABLE IF EXISTS flg_otorisasi;
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS monitoring_pastdue_summary;
DROP TABLE IF EXISTS monitoring_sla_pipeline;
DROP TABLE IF EXISTS monitoring_ao_targets;
DROP TABLE IF EXISTS monitoring_eod_status;
DROP TABLE IF EXISTS emergency_overrides;
DROP TABLE IF EXISTS user_delegations;
DROP TABLE IF EXISTS notification_logs;
DROP TABLE IF EXISTS outbox_events;
DROP TABLE IF EXISTS auth_decisions;
DROP TABLE IF EXISTS auth_steps;
DROP TABLE IF EXISTS auth_request_attachments;
DROP TABLE IF EXISTS auth_request_credits;
DROP TABLE IF EXISTS auth_requests;
DROP TABLE IF EXISTS auth_limits;
DROP TABLE IF EXISTS user_client_access;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS client_transaction_types;
DROP TABLE IF EXISTS client_source_connections;
DROP TABLE IF EXISTS branches;
DROP TABLE IF EXISTS clients;

-- ============================================================================
-- DOMAIN 1: CORE TENANT & ORGANISASI CABANG
-- ============================================================================

-- 01. Master Data Institusi / Bank Mitra (Multi-Tenant Root)
CREATE TABLE clients (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    company_id VARCHAR(32) NOT NULL COMMENT 'Kode aktivasi perangkat (contoh: BPR-PRIMA), case-insensitive',
    name VARCHAR(150) NOT NULL COMMENT 'Nama resmi institusi bank / BPR / multifinance',
    short_name VARCHAR(80) NOT NULL COMMENT 'Nama singkat tampilan aplikasi',
    is_cbs_enabled TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Saklar aktif/nonaktif sumber transaksi CBS',
    is_top_operator_enabled TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Saklar aktif/nonaktif sumber transaksi TOP Operator',
    eod_reminder_time TIME NOT NULL DEFAULT '16:00:00' COMMENT 'Jam cut-off EOD harian pemicu ALERT_RED',
    is_active TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Status aktif lisensi tenant',
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_clients_company_id (company_id),
    CONSTRAINT chk_clients_min_one_source CHECK (is_cbs_enabled = 1 OR is_top_operator_enabled = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='01. Master data tenant institusi dengan validasi minimal 1 sistem sumber aktif';

-- 02. Master Kantor Cabang per Tenant
CREATE TABLE branches (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    client_id CHAR(36) NOT NULL,
    branch_code VARCHAR(20) NOT NULL COMMENT 'Kode kantor cabang (contoh: JKT-PST, SBY-01)',
    branch_name VARCHAR(120) NOT NULL COMMENT 'Nama lengkap kantor cabang',
    region VARCHAR(80) NULL COMMENT 'Wilayah / area operasional',
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_branches_client_code (client_id, branch_code),
    KEY idx_branches_client (client_id),
    CONSTRAINT fk_branches_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='02. Master kantor cabang per institusi tenant';

-- ============================================================================
-- DOMAIN 2: INTEGRASI SISTEM SUMBER & RULE ENGINE TRANSAKSI
-- ============================================================================

-- 03. Konfigurasi Koneksi DB CBS & Webhook TOP Operator (Terenkripsi AES-256-GCM)
CREATE TABLE client_source_connections (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    client_id CHAR(36) NOT NULL,
    branch_id CHAR(36) NULL COMMENT 'NULL jika koneksi database CBS terpusat',
    source_system VARCHAR(20) NOT NULL,
    db_driver VARCHAR(30) NOT NULL DEFAULT 'MYSQL',
    host VARCHAR(255) NULL,
    port INT NULL,
    database_name VARCHAR(100) NULL,
    username_encrypted TEXT NULL COMMENT 'Username DB terenkripsi AES-256-GCM',
    secret_encrypted_aes256 TEXT NOT NULL COMMENT 'Password DB / HMAC Secret terenkripsi AES-256-GCM',
    webhook_url VARCHAR(500) NULL COMMENT 'Endpoint callback write-back',
    polling_interval_sec INT NOT NULL DEFAULT 3 COMMENT 'Interval polling CBS Poller Daemon (detik)',
    connection_status VARCHAR(25) NOT NULL DEFAULT 'ONLINE',
    last_heartbeat_at TIMESTAMP(3) NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_source_conn_client (client_id, source_system),
    CONSTRAINT fk_source_conn_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_source_conn_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL,
    CONSTRAINT chk_source_conn_system CHECK (source_system IN ('CBS', 'TOP_OPERATOR')),
    CONSTRAINT chk_source_conn_driver CHECK (db_driver IN ('MYSQL', 'POSTGRESQL', 'SQLSERVER', 'ORACLE', 'REST_WEBHOOK')),
    CONSTRAINT chk_source_conn_status CHECK (connection_status IN ('ONLINE', 'HIGH_LATENCY', 'OFFLINE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='03. Konfigurasi jembatan koneksi CBS & TOP Operator terenkripsi AES-256-GCM';

-- 04. Katalog Dinamis 21 Jenis Transaksi & Kebijakan SLA per Tenant
CREATE TABLE client_transaction_types (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    client_id CHAR(36) NOT NULL,
    tx_code VARCHAR(50) NOT NULL COMMENT 'Kode modul transaksi (contoh: TRANSAKSI_TAB, APPROVAL_MEMORANDUM)',
    tx_name VARCHAR(120) NOT NULL COMMENT 'Nama tampilan jenis transaksi',
    category VARCHAR(30) NOT NULL,
    source_system VARCHAR(20) NOT NULL,
    sla_policy VARCHAR(30) NOT NULL COMMENT 'STRICT_EXPIRY untuk CBS, ESCALATE_AND_PERSIST untuk TOP_OPERATOR',
    min_amount_threshold DECIMAL(18,2) NOT NULL DEFAULT 0.00 COMMENT 'Ambang nominal minimum pemicu otorisasi',
    require_fingerprint TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Wajib Sidik Jari (fallback Security PIN 6-Digit)',
    sla_value INT NOT NULL DEFAULT 15 COMMENT 'Nilai numerik batas waktu SLA yang diinput Admin',
    sla_unit VARCHAR(10) NOT NULL DEFAULT 'MINUTES' COMMENT 'Satuan input SLA: MINUTES (Menit) atau HOURS (Jam)',
    sla_minutes INT NOT NULL DEFAULT 15 COMMENT 'Konversi total SLA dalam menit untuk kalkulasi timer',
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_tx_types_client_code (client_id, tx_code),
    KEY idx_tx_types_client_source (client_id, source_system, is_active),
    CONSTRAINT fk_tx_types_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT chk_tx_types_category CHECK (category IN ('TABUNGAN', 'DEPOSITO', 'VOID', 'BACKDATE', 'KREDIT')),
    CONSTRAINT chk_tx_types_source CHECK (source_system IN ('CBS', 'TOP_OPERATOR')),
    CONSTRAINT chk_tx_types_sla_policy CHECK (sla_policy IN ('STRICT_EXPIRY', 'ESCALATE_AND_PERSIST')),
    CONSTRAINT chk_tx_types_sla_unit CHECK (sla_unit IN ('MINUTES', 'HOURS')),
    CONSTRAINT chk_tx_types_sla_positive CHECK (sla_value > 0 AND sla_minutes > 0 AND min_amount_threshold >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='04. Katalog dinamis 21 jenis transaksi per tenant beserta mode & batas SLA';

-- ============================================================================
-- DOMAIN 3: IAM, KEAMANAN BRUTE-FORCE & MATRIKS LIMIT
-- ============================================================================

-- 05. Data Akun Pejabat / Administrator & Keamanan Perangkat
CREATE TABLE users (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    client_id CHAR(36) NOT NULL COMMENT 'Tenant utama (home tenant) akun terdaftar',
    nip VARCHAR(30) NOT NULL COMMENT 'Nomor Induk Pegawai (validasi Anti Self-Approval)',
    username VARCHAR(60) NOT NULL COMMENT 'Username login unik per tenant',
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NULL,
    phone_number VARCHAR(30) NULL,
    password_hash TEXT NOT NULL COMMENT 'Hash kata sandi menggunakan Argon2id',
    pin_hash TEXT NULL COMMENT 'Hash Security PIN 6-Digit (Argon2id); NULL saat baru dibuat atau pasca Reset PIN',
    requires_pin_setup TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = Wajib buat & konfirmasi PIN 6-Digit baru sebelum akses Beranda',
    role_code VARCHAR(20) NOT NULL,
    hierarchy_level SMALLINT NOT NULL COMMENT '1-3: Maker, 4: Supervisor, 5: Pincab, 6: Direksi, 9: Admin',
    is_2fa_enabled TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Status aktif verifikasi OTP 6-digit saat login',
    is_fingerprint_enabled TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Preferensi autentikasi Sidik Jari (fallback PIN 6-Digit)',
    ringtone_preference VARCHAR(30) NOT NULL DEFAULT 'Chime',
    bound_device_id VARCHAR(128) NULL COMMENT 'ID perangkat seluler terikat',
    failed_login_attempts SMALLINT NOT NULL DEFAULT 0 COMMENT 'Counter gagal login password (terkunci jika >= 5)',
    pin_failed_attempts SMALLINT NOT NULL DEFAULT 0 COMMENT 'Counter salah Security PIN 6-Digit saat transaksi (terkunci jika >= 3)',
    is_locked TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 = Account & Device Locked (dibuka melalui tombol Unlock Admin)',
    lock_reason VARCHAR(255) NULL COMMENT 'Alasan penguncian akun (5x gagal login atau 3x salah PIN)',
    locked_at TIMESTAMP(3) NULL,
    onesignal_player_id VARCHAR(100) NULL COMMENT 'Token perangkat untuk push notification darurat',
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_client_nip (client_id, nip),
    UNIQUE KEY uk_users_client_username (client_id, username),
    KEY idx_users_client_role (client_id, role_code, is_locked),
    CONSTRAINT fk_users_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT chk_users_role CHECK (role_code IN ('MAKER', 'SUPERVISOR', 'PINCAB', 'DIREKSI', 'ADMIN')),
    CONSTRAINT chk_users_attempts_non_neg CHECK (failed_login_attempts >= 0 AND pin_failed_attempts >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='05. Pengguna, proteksi brute-force (5x login / 3x PIN), dan validasi requires_pin_setup';

-- 06. Relasi Akses Multi-Tenant (User Federation Direksi / Holding)
CREATE TABLE user_client_access (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    user_id CHAR(36) NOT NULL,
    client_id CHAR(36) NOT NULL,
    role_code VARCHAR(20) NOT NULL,
    hierarchy_level SMALLINT NOT NULL,
    limit_per_tx DECIMAL(18,2) NOT NULL DEFAULT 0.00 COMMENT '0 = Tanpa Batas (Unlimited)',
    limit_daily DECIMAL(18,2) NOT NULL DEFAULT 0.00 COMMENT '0 = Tanpa Batas (Unlimited)',
    assigned_branch_ids_json JSON NOT NULL COMMENT 'Daftar UUID cabang yang dapat diakses user pada tenant ini',
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_client_access (user_id, client_id),
    KEY idx_uca_client (client_id),
    CONSTRAINT fk_uca_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_uca_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT chk_uca_role CHECK (role_code IN ('MAKER', 'SUPERVISOR', 'PINCAB', 'DIREKSI', 'ADMIN'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='06. User Federation lintas tenant bagi Direksi/Holding tanpa login ulang';

-- 07. Matriks Limit Wewenang Persetujuan Berjenjang & Dual Authorization
CREATE TABLE auth_limits (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    client_id CHAR(36) NOT NULL,
    role_code VARCHAR(20) NOT NULL,
    hierarchy_level SMALLINT NOT NULL COMMENT '4: Supervisor, 5: Pincab, 6: Direksi',
    source_system VARCHAR(20) NOT NULL DEFAULT 'ALL',
    max_amount_per_tx DECIMAL(18,2) NOT NULL DEFAULT 0.00 COMMENT 'Plafon stage per transaksi (0 = Unlimited)',
    max_amount_daily DECIMAL(18,2) NOT NULL DEFAULT 0.00 COMMENT 'Plafon harian (0 = Unlimited)',
    require_dual_auth TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 = Wajib persetujuan 2 pejabat (Four-Eyes Principle)',
    description VARCHAR(255) NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_auth_limits_client_level (client_id, hierarchy_level, source_system),
    CONSTRAINT fk_auth_limits_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT chk_auth_limits_role CHECK (role_code IN ('SUPERVISOR', 'PINCAB', 'DIREKSI')),
    CONSTRAINT chk_auth_limits_source CHECK (source_system IN ('CBS', 'TOP_OPERATOR', 'ALL'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='07. Matriks plafon stage (L4-L6) & kebijakan Dual Authorization';

-- ============================================================================
-- DOMAIN 4: CORE AUTHORIZATION, STAGING, DUAL-CHANNEL SYNC & LAMPIRAN
-- ============================================================================

-- 08. Tabel Induk Permintaan Otorisasi (CBS & TOP Operator)
CREATE TABLE auth_requests (
    id VARCHAR(32) NOT NULL COMMENT 'Nomor tiket otorisasi terpusat (contoh: TRX-9083)',
    client_id CHAR(36) NOT NULL,
    branch_id CHAR(36) NOT NULL,
    external_ref_id VARCHAR(100) NOT NULL COMMENT 'ID referensi unik dari tabel flg_otorisasi CBS atau TOP Operator',
    source_system VARCHAR(20) NOT NULL,
    sla_policy VARCHAR(30) NOT NULL COMMENT 'STRICT_EXPIRY (CBS) vs ESCALATE_AND_PERSIST (TOP_OPERATOR)',
    product_category VARCHAR(20) NULL COMMENT 'SERTIFIKAT atau UMI (khusus pengajuan kredit TOP Operator)',
    product_badge VARCHAR(100) NULL COMMENT 'Badge label produk (misal: Approval Memorandum - Produk Sertifikat (SHM/SHGB))',
    tx_code VARCHAR(50) NOT NULL,
    title VARCHAR(150) NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    account_number VARCHAR(50) NOT NULL,
    amount DECIMAL(18,2) NOT NULL,
    description TEXT NULL,
    maker_nip VARCHAR(30) NOT NULL COMMENT 'NIP penginput transaksi (validasi Anti Self-Approval)',
    maker_name VARCHAR(120) NOT NULL,
    required_level SMALLINT NOT NULL COMMENT 'Level minimal pejabat aktif saat ini (4, 5, atau 6)',
    target_final_level SMALLINT NOT NULL COMMENT 'Level puncak untuk persetujuan berjenjang (Staging)',
    is_escalated TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 = Berpindah stage lanjutan atau tereskalasi SLA',
    is_overdue TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 = TOP Operator melewati batas SLA (OVERDUE / ESCALATED)',
    require_dual_auth TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 = Wajib Dual Authorization (Four-Eyes)',
    processed_via_web TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 = Sudah diproses via Backoffice Web TOP Operator (mobile read-only)',
    web_decision VARCHAR(20) NULL COMMENT 'Keputusan kanal web: APPROVED atau REJECTED',
    web_processed_at TIMESTAMP(3) NULL,
    staging_stopped TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 = Sisa jenjang dihentikan akibat penolakan (REJECTED flg=2)',
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    expired_note TEXT NULL COMMENT 'Keterangan saat CBS EXPIRED (flg=3)',
    sla_expires_at TIMESTAMP(3) NOT NULL,
    responded_at TIMESTAMP(3) NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_auth_requests_ext_ref (client_id, external_ref_id),
    KEY idx_auth_requests_queue (client_id, branch_id, status, sla_expires_at),
    KEY idx_auth_requests_source (client_id, source_system, status),
    CONSTRAINT fk_auth_requests_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_auth_requests_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE RESTRICT,
    CONSTRAINT chk_auth_requests_amount CHECK (amount >= 0),
    CONSTRAINT chk_auth_requests_source CHECK (source_system IN ('CBS', 'TOP_OPERATOR')),
    CONSTRAINT chk_auth_requests_sla_policy CHECK (sla_policy IN ('STRICT_EXPIRY', 'ESCALATE_AND_PERSIST')),
    CONSTRAINT chk_auth_requests_product CHECK (product_category IS NULL OR product_category IN ('SERTIFIKAT', 'UMI')),
    CONSTRAINT chk_auth_requests_web_dec CHECK (web_decision IS NULL OR web_decision IN ('APPROVED', 'REJECTED')),
    CONSTRAINT chk_auth_requests_status CHECK (
        status IN (
            'PENDING',
            'AWAITING_SECOND_APPROVER',
            'APPROVED',
            'REJECTED',
            'EXPIRED',
            'WEB_PROCESSED',
            'CBS_SYNC_FAILED'
        )
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='08. Tabel induk transaksi otorisasi CBS & TOP Operator';

-- 09. Detail Analisis Kredit (Khusus TOP Operator)
CREATE TABLE auth_request_credits (
    request_id VARCHAR(32) NOT NULL,
    proposed_amount DECIMAL(18,2) NOT NULL COMMENT 'Nominal pengajuan awal debitur',
    analyst_rec_amount DECIMAL(18,2) NOT NULL COMMENT 'Nominal rekomendasi Credit Analyst',
    tenor_months INT NOT NULL COMMENT 'Jangka waktu pembiayaan (bulan)',
    monthly_installment DECIMAL(18,2) NOT NULL COMMENT 'Estimasi angsuran per bulan',
    rpc_ratio_pct DECIMAL(5,2) NULL COMMENT 'Repayment Capacity (%)',
    ltv_ratio_pct DECIMAL(5,2) NULL COMMENT 'Loan-to-Value agunan (%)',
    analyst_notes TEXT NULL COMMENT 'Catatan kelayakan kredit dari analis',
    PRIMARY KEY (request_id),
    CONSTRAINT fk_arc_request FOREIGN KEY (request_id) REFERENCES auth_requests(id) ON DELETE CASCADE,
    CONSTRAINT chk_arc_tenor CHECK (tenor_months > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='09. Rincian analisis kredit TOP Operator (1-ke-1 dengan auth_requests)';

-- 10. Lampiran Dokumen Terkategori (4 Kategori PRD)
CREATE TABLE auth_request_attachments (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    request_id VARCHAR(32) NOT NULL,
    doc_category VARCHAR(40) NOT NULL COMMENT 'IDENTITAS_KTP_KK | AGUNAN_SERTIFIKAT | HASIL_SLIK | MEMO_PEMBIAYAAN',
    doc_label VARCHAR(100) NOT NULL COMMENT 'Label dokumen (KTP, KK, SHM/SHGB, Hasil SLIK, Memo Pembiayaan)',
    file_name VARCHAR(255) NOT NULL,
    storage_object_key TEXT NOT NULL COMMENT 'Path objek terenkripsi AES-256 pada private S3/MinIO',
    mime_type VARCHAR(60) NOT NULL,
    file_size_bytes BIGINT NOT NULL DEFAULT 0,
    verification_summary TEXT NULL,
    is_verified TINYINT(1) NOT NULL DEFAULT 1,
    uploaded_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_attachments_request_cat (request_id, doc_category),
    CONSTRAINT fk_attachments_request FOREIGN KEY (request_id) REFERENCES auth_requests(id) ON DELETE CASCADE,
    CONSTRAINT chk_attachments_category CHECK (
        doc_category IN (
            'IDENTITAS_KTP_KK',
            'AGUNAN_SERTIFIKAT',
            'HASIL_SLIK',
            'MEMO_PEMBIAYAAN'
        )
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='10. Lampiran dokumen terkategori (Identitas, Agunan Sertifikat, Hasil SLIK, Memo Pembiayaan)';

-- 11. Tahapan Persetujuan Berjenjang (Staging) & Dual Authorization (Four-Eyes)
CREATE TABLE auth_steps (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    request_id VARCHAR(32) NOT NULL,
    step_type VARCHAR(25) NOT NULL COMMENT 'DUAL_AUTH_1 | DUAL_AUTH_2 | HIERARCHY_STAGE',
    stage_level SMALLINT NOT NULL COMMENT 'Level jabatan pejabat pada stage ini (4, 5, atau 6)',
    approver_id CHAR(36) NOT NULL,
    approver_nip VARCHAR(30) NOT NULL,
    approver_name VARCHAR(120) NOT NULL,
    auth_method VARCHAR(20) NOT NULL COMMENT 'FINGERPRINT atau SECURITY_PIN',
    approved_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_auth_steps_request (request_id, approved_at),
    CONSTRAINT fk_auth_steps_request FOREIGN KEY (request_id) REFERENCES auth_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_auth_steps_approver FOREIGN KEY (approver_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT chk_auth_steps_type CHECK (step_type IN ('DUAL_AUTH_1', 'DUAL_AUTH_2', 'HIERARCHY_STAGE')),
    CONSTRAINT chk_auth_steps_method CHECK (auth_method IN ('FINGERPRINT', 'SECURITY_PIN'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='11. Riwayat persetujuan berjenjang (Staging L4-L6) & Approver 1/2 Dual Auth';

-- 12. Rekam Keputusan Final Eksekusi (Approve / Reject)
CREATE TABLE auth_decisions (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    request_id VARCHAR(32) NOT NULL,
    client_id CHAR(36) NOT NULL,
    decision VARCHAR(20) NOT NULL COMMENT 'APPROVED atau REJECTED',
    auth_method VARCHAR(20) NOT NULL COMMENT 'FINGERPRINT | SECURITY_PIN | BACKOFFICE_WEB',
    approver_id CHAR(36) NOT NULL,
    approver_nip VARCHAR(30) NOT NULL,
    approver_name VARCHAR(120) NOT NULL,
    reject_reason TEXT NULL COMMENT 'Wajib minimal 10 karakter jika decision = REJECTED',
    tee_signature_payload TEXT NULL COMMENT 'Tanda tangan kriptografis Hardware Keystore/TEE',
    device_id VARCHAR(128) NULL,
    ip_address VARCHAR(45) NULL,
    decided_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_auth_decisions_request (request_id),
    KEY idx_auth_decisions_client (client_id, decided_at),
    CONSTRAINT fk_auth_decisions_request FOREIGN KEY (request_id) REFERENCES auth_requests(id) ON DELETE RESTRICT,
    CONSTRAINT fk_auth_decisions_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_auth_decisions_approver FOREIGN KEY (approver_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT chk_auth_decisions_type CHECK (decision IN ('APPROVED', 'REJECTED')),
    CONSTRAINT chk_auth_decisions_method CHECK (auth_method IN ('FINGERPRINT', 'SECURITY_PIN', 'BACKOFFICE_WEB'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='12. Rekam keputusan akhir otorisasi beserta alasan penolakan & tanda tangan TEE';

-- ============================================================================
-- DOMAIN 5: TRANSACTIONAL OUTBOX & NOTIFIKASI PUSH
-- ============================================================================

-- 13. Transactional Outbox untuk Callback Write-Back & Manual Re-Trigger Admin
CREATE TABLE outbox_events (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    client_id CHAR(36) NOT NULL,
    request_id VARCHAR(32) NOT NULL,
    idempotency_key CHAR(36) NOT NULL COMMENT 'Kunci idempotensi mencegah write-back ganda',
    target_system VARCHAR(20) NOT NULL COMMENT 'CBS atau TOP_OPERATOR',
    endpoint_path VARCHAR(255) NOT NULL,
    flg_otorisasi_value TINYINT NOT NULL COMMENT '1 = Approved, 2 = Rejected, 3 = Expired (CBS Strict Expiry)',
    payload_json JSON NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING | RETRYING | SENT | NEEDS_REVIEW',
    retry_count SMALLINT NOT NULL DEFAULT 0,
    max_retries SMALLINT NOT NULL DEFAULT 3,
    http_status_code VARCHAR(50) NULL,
    last_error_message TEXT NULL,
    manual_retrigger_count SMALLINT NOT NULL DEFAULT 0 COMMENT 'Jumlah eksekusi Kirim Ulang Manual oleh Admin',
    next_retry_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_outbox_idempotency (idempotency_key),
    KEY idx_outbox_worker_poll (status, next_retry_at),
    KEY idx_outbox_client_status (client_id, status, updated_at),
    CONSTRAINT fk_outbox_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_outbox_request FOREIGN KEY (request_id) REFERENCES auth_requests(id) ON DELETE RESTRICT,
    CONSTRAINT chk_outbox_target CHECK (target_system IN ('CBS', 'TOP_OPERATOR')),
    CONSTRAINT chk_outbox_flg CHECK (flg_otorisasi_value IN (1, 2, 3)),
    CONSTRAINT chk_outbox_status CHECK (status IN ('PENDING', 'RETRYING', 'SENT', 'NEEDS_REVIEW'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='13. Transactional Outbox untuk reliabilitas callback & fitur Manual Re-Trigger Admin';

-- 14. Log Pengiriman Push Notification (OneSignal API)
CREATE TABLE notification_logs (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    client_id CHAR(36) NOT NULL,
    request_id VARCHAR(32) NOT NULL,
    recipient_user_id CHAR(36) NOT NULL,
    onesignal_player_id VARCHAR(100) NULL,
    notification_type VARCHAR(30) NOT NULL DEFAULT 'NEW_APPROVAL',
    title VARCHAR(150) NOT NULL,
    body TEXT NOT NULL,
    delivery_status VARCHAR(20) NOT NULL DEFAULT 'SENT',
    provider_response TEXT NULL,
    sent_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_notif_logs_client_user (client_id, recipient_user_id, sent_at),
    CONSTRAINT fk_notif_logs_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_notif_logs_request FOREIGN KEY (request_id) REFERENCES auth_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_notif_logs_user FOREIGN KEY (recipient_user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_notif_status CHECK (delivery_status IN ('SENT', 'FAILED', 'DELIVERED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='14. Log pengiriman push notification darurat ke perangkat pejabat';

-- ============================================================================
-- DOMAIN 6: TATA KELOLA (DELEGASI WEWENANG & EMERGENCY OVERRIDE)
-- ============================================================================

-- 15. Pelimpahan Wewenang Sementara Antar Pejabat
CREATE TABLE user_delegations (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    client_id CHAR(36) NOT NULL,
    from_user_id CHAR(36) NOT NULL COMMENT 'Pejabat pemberi delegasi',
    to_user_id CHAR(36) NOT NULL COMMENT 'Pejabat penerima delegasi',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason VARCHAR(255) NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_by CHAR(36) NOT NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_delegations_client_active (client_id, is_active, start_date, end_date),
    CONSTRAINT fk_delegations_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_delegations_from_user FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_delegations_to_user FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_delegations_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT chk_delegations_dates CHECK (end_date >= start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='15. Pelimpahan wewenang otorisasi sementara (cuti / dinas luar)';

-- 16. Kode Override Darurat Sekali Pakai (One-Time Emergency Token)
CREATE TABLE emergency_overrides (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    client_id CHAR(36) NOT NULL,
    branch_id CHAR(36) NOT NULL,
    override_code VARCHAR(32) NOT NULL COMMENT 'Kode token darurat (contoh: OVR-884920)',
    reason VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP(3) NOT NULL,
    is_used TINYINT(1) NOT NULL DEFAULT 0,
    used_by_user_id CHAR(36) NULL,
    used_at TIMESTAMP(3) NULL,
    created_by CHAR(36) NOT NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_override_client_code (client_id, override_code),
    KEY idx_override_branch_active (client_id, branch_id, is_used, expires_at),
    CONSTRAINT fk_override_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_override_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE RESTRICT,
    CONSTRAINT fk_override_used_by FOREIGN KEY (used_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_override_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='16. Kode override darurat sekali pakai per cabang';

-- ============================================================================
-- DOMAIN 7: MONITORING EKSEKUTIF (SUB-BAB 6.5 PRD: SERTIFIKAT VS UMI)
-- ============================================================================

-- 17. Status Tutup Kas Harian (EOD CBS) per Cabang
CREATE TABLE monitoring_eod_status (
    branch_id CHAR(36) NOT NULL,
    client_id CHAR(36) NOT NULL,
    eod_status VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS' COMMENT 'CLOSED | IN_PROGRESS | ALERT_RED',
    cutoff_time TIME NOT NULL DEFAULT '16:00:00' COMMENT 'Jam cut-off EOD (16.00 WIB)',
    is_past_cutoff TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 = Melewati cut-off 16.00 WIB & kas belum tutup',
    pending_trx_count INT NOT NULL DEFAULT 0 COMMENT 'Jumlah transaksi PENDING yang menahan EOD',
    cash_balance DECIMAL(18,2) NOT NULL DEFAULT 0.00,
    updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (branch_id),
    KEY idx_mon_eod_client (client_id, eod_status),
    CONSTRAINT fk_mon_eod_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE,
    CONSTRAINT fk_mon_eod_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT chk_mon_eod_status CHECK (eod_status IN ('CLOSED', 'IN_PROGRESS', 'ALERT_RED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='17. Status tutup kas EOD CBS per cabang (tampil saat saklar CBS aktif)';

-- 18. KPI & Realisasi Pencairan Account Officer (Sertifikat vs UMI)
CREATE TABLE monitoring_ao_targets (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    client_id CHAR(36) NOT NULL,
    branch_id CHAR(36) NOT NULL,
    period_month CHAR(7) NOT NULL COMMENT 'Periode bulanan format YYYY-MM (contoh: 2026-11)',
    product_category VARCHAR(20) NOT NULL COMMENT 'SERTIFIKAT atau UMI',
    active_ao_count INT NOT NULL DEFAULT 0,
    late_leads_count INT NOT NULL DEFAULT 0,
    achieved_amount DECIMAL(18,2) NOT NULL DEFAULT 0.00,
    target_amount DECIMAL(18,2) NOT NULL DEFAULT 0.00,
    updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_mon_ao_branch_prod (client_id, branch_id, period_month, product_category),
    KEY idx_mon_ao_client_prod (client_id, product_category),
    CONSTRAINT fk_mon_ao_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_mon_ao_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE,
    CONSTRAINT chk_mon_ao_product CHECK (product_category IN ('SERTIFIKAT', 'UMI'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='18. KPI & realisasi pencairan AO dinamis per produk (Sertifikat vs UMI)';

-- 19. Monitoring SLA Pipeline Kredit 4 Tahapan (Sertifikat = Hari, UMI = Jam)
CREATE TABLE monitoring_sla_pipeline (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    client_id CHAR(36) NOT NULL,
    branch_id CHAR(36) NOT NULL,
    product_category VARCHAR(20) NOT NULL COMMENT 'SERTIFIKAT (Ambang Hari) vs UMI (Ambang Jam)',
    pipeline_stage VARCHAR(40) NOT NULL COMMENT 'SURVEYOR | KREDIT_ANALIS_MEMO | CHECKING_DATA | APPROVAL_MEMO',
    sla_threshold_label VARCHAR(50) NOT NULL COMMENT 'Contoh: Maks. 2 Hari (Sertifikat) atau Maks. 4 Jam (UMI)',
    active_count INT NOT NULL DEFAULT 0 COMMENT 'Jumlah berkas aktif pada tahapan ini',
    overdue_count INT NOT NULL DEFAULT 0 COMMENT 'Jumlah berkas OVERDUE pada tahapan ini',
    updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_mon_pipeline_stage (client_id, branch_id, product_category, pipeline_stage),
    KEY idx_mon_pipeline_client (client_id, product_category),
    CONSTRAINT fk_mon_pipeline_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_mon_pipeline_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE,
    CONSTRAINT chk_mon_pipeline_product CHECK (product_category IN ('SERTIFIKAT', 'UMI')),
    CONSTRAINT chk_mon_pipeline_stage CHECK (
        pipeline_stage IN (
            'SURVEYOR',
            'KREDIT_ANALIS_MEMO',
            'CHECKING_DATA',
            'APPROVAL_MEMO'
        )
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='19. Monitoring berkas aktif & OVERDUE pada 4 tahapan kredit (Hari vs Jam)';

-- 20. Kolektibilitas & Pastdue berdasarkan Bucket DPD (Sertifikat vs UMI)
CREATE TABLE monitoring_pastdue_summary (
    id CHAR(36) NOT NULL DEFAULT (UUID()),
    client_id CHAR(36) NOT NULL,
    branch_id CHAR(36) NOT NULL,
    product_category VARCHAR(20) NOT NULL COMMENT 'SERTIFIKAT atau UMI',
    dpd_1_30_debtors INT NOT NULL DEFAULT 0,
    dpd_1_30_amount DECIMAL(18,2) NOT NULL DEFAULT 0.00,
    dpd_31_90_debtors INT NOT NULL DEFAULT 0,
    dpd_31_90_amount DECIMAL(18,2) NOT NULL DEFAULT 0.00,
    dpd_over_90_debtors INT NOT NULL DEFAULT 0,
    dpd_over_90_amount DECIMAL(18,2) NOT NULL DEFAULT 0.00,
    npl_ratio DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT 'Rasio NPL (%)',
    updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_mon_pastdue_branch_prod (client_id, branch_id, product_category),
    KEY idx_mon_pastdue_client (client_id, product_category),
    CONSTRAINT fk_mon_pastdue_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_mon_pastdue_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE,
    CONSTRAINT chk_mon_pastdue_product CHECK (product_category IN ('SERTIFIKAT', 'UMI'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='20. Ringkasan kolektibilitas & pastdue bucket DPD 1-30, 31-90, dan >90 / NPL';

-- 20a. Rincian Leads AO per Produk & Tahapan Status (Pillar "Aktivitas AO by Produk")
CREATE TABLE monitoring_ao_leads (
    id VARCHAR(20) NOT NULL COMMENT 'Nomor leads (contoh: SRT-101, UMI-204)',
    client_id CHAR(36) NOT NULL,
    branch_id CHAR(36) NOT NULL,
    product_category VARCHAR(20) NOT NULL COMMENT 'SERTIFIKAT atau UMI',
    application_type VARCHAR(10) NOT NULL COMMENT 'NEW atau RO (Repeat Order)',
    status VARCHAR(20) NOT NULL COMMENT 'PROSPECT | SURVEY | SURVEY_DONE | PP1 | PP2 | APPROVE | REJECTED',
    debtor_name VARCHAR(150) NOT NULL,
    ao_name VARCHAR(120) NOT NULL,
    ao_nip VARCHAR(30) NOT NULL,
    amount DECIMAL(18,2) NOT NULL,
    aging_label VARCHAR(60) NOT NULL COMMENT 'Contoh: Selesai (2j 10m), 1 Hari, Ditolak (SLIK)',
    submitted_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_mon_ao_leads_scope (client_id, branch_id, product_category),
    CONSTRAINT fk_mon_ao_leads_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_mon_ao_leads_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE,
    CONSTRAINT chk_mon_ao_leads_product CHECK (product_category IN ('SERTIFIKAT', 'UMI')),
    CONSTRAINT chk_mon_ao_leads_type CHECK (application_type IN ('NEW', 'RO')),
    CONSTRAINT chk_mon_ao_leads_status CHECK (status IN ('PROSPECT', 'SURVEY', 'SURVEY_DONE', 'PP1', 'PP2', 'APPROVE', 'REJECTED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='20a. Rincian leads AO per produk & tahapan status (pillar Aktivitas AO by Produk)';

-- 20b. Early Warning - Debitur Menunggak
CREATE TABLE monitoring_early_warning_arrears (
    id VARCHAR(20) NOT NULL,
    client_id CHAR(36) NOT NULL,
    branch_id CHAR(36) NOT NULL,
    debtor_name VARCHAR(150) NOT NULL,
    account_number VARCHAR(50) NOT NULL,
    ao_name VARCHAR(120) NOT NULL,
    kol_level VARCHAR(10) NOT NULL COMMENT 'Kol 2 | Kol 3 | Kol 4 | Kol 5',
    dpd_days INT NOT NULL,
    arrears_amount DECIMAL(18,2) NOT NULL,
    outstanding_amount DECIMAL(18,2) NOT NULL,
    principal_due DECIMAL(18,2) NOT NULL,
    interest_due DECIMAL(18,2) NOT NULL,
    due_date DATE NOT NULL,
    product_name VARCHAR(150) NOT NULL,
    PRIMARY KEY (id),
    KEY idx_mon_ew_arrears_scope (client_id, branch_id),
    CONSTRAINT fk_mon_ew_arrears_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_mon_ew_arrears_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='20b. Early Warning: debitur menunggak';

-- 20c. Early Warning - Debitur Jatuh Tempo Pembiayaan H-7
CREATE TABLE monitoring_early_warning_jtp (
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
    PRIMARY KEY (id),
    KEY idx_mon_ew_jtp_scope (client_id, branch_id),
    CONSTRAINT fk_mon_ew_jtp_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_mon_ew_jtp_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='20c. Early Warning: debitur jatuh tempo pembiayaan H-7';

-- 20d. Early Warning - Deposito Jatuh Tempo H-7
CREATE TABLE monitoring_early_warning_deposito (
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
    rollover_instruction VARCHAR(20) NOT NULL COMMENT 'ARO atau Non-ARO',
    PRIMARY KEY (id),
    KEY idx_mon_ew_deposito_scope (client_id, branch_id),
    CONSTRAINT fk_mon_ew_deposito_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_mon_ew_deposito_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE,
    CONSTRAINT chk_mon_ew_deposito_rollover CHECK (rollover_instruction IN ('ARO', 'Non-ARO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='20d. Early Warning: deposito jatuh tempo H-7';

-- ============================================================================
-- DOMAIN 8: IMMUTABLE APPEND-ONLY AUDIT TRAIL (NFR-AUD-01 & NFR-AUD-02)
-- ============================================================================

-- 21. Log Audit Permanen (Dilarang UPDATE & DELETE via Database Trigger)
CREATE TABLE audit_logs (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    client_id CHAR(36) NOT NULL,
    actor_nip VARCHAR(30) NOT NULL,
    actor_name VARCHAR(120) NOT NULL,
    actor_role VARCHAR(20) NOT NULL,
    action_type VARCHAR(30) NOT NULL,
    reference_id VARCHAR(50) NULL COMMENT 'ID transaksi, NIP target, ID Outbox, atau kode konfigurasi',
    amount DECIMAL(18,2) NULL,
    ip_address VARCHAR(45) NOT NULL COMMENT 'Mendukung IPv4 dan IPv6',
    device_id VARCHAR(128) NULL,
    details TEXT NOT NULL,
    prev_record_hash CHAR(64) NULL COMMENT 'SHA-256 hash baris sebelumnya (Hash Chaining anti-tampering)',
    record_hash CHAR(64) NULL COMMENT 'SHA-256 hash baris saat ini',
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_audit_logs_client_time (client_id, created_at DESC),
    KEY idx_audit_logs_action (client_id, action_type),
    KEY idx_audit_logs_ref (client_id, reference_id),
    CONSTRAINT fk_audit_logs_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
    CONSTRAINT chk_audit_logs_action CHECK (
        action_type IN (
            'APPROVE',
            'REJECT',
            'ESCALATE',
            'ACCOUNT_LOCKED',
            'UNLOCK_ACCOUNT',
            'RESET_PIN',
            'OUTBOX_RETRIGGER',
            'CONFIG_UPDATE',
            'EMERGENCY_OVERRIDE'
        )
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='21. Log audit permanen (append-only) seluruh aktivitas keamanan & keputusan';

DELIMITER $$

CREATE TRIGGER trg_immutable_audit_logs_update
BEFORE UPDATE ON audit_logs
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'COMPLIANCE VIOLATION: Tabel audit_logs bersifat immutable dan tidak dapat diubah (UPDATE dilarang).';
END$$

CREATE TRIGGER trg_immutable_audit_logs_delete
BEFORE DELETE ON audit_logs
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'COMPLIANCE VIOLATION: Tabel audit_logs bersifat immutable dan tidak dapat dihapus (DELETE dilarang).';
END$$

DELIMITER ;

-- ============================================================================
-- DOMAIN 9: EXTERNAL CBS BRIDGE INTERFACE TABLE (DATABASE MITRA CBS)
-- ============================================================================

-- 22. Tabel Antarmuka Standar pada Database CBS Mitra (Dipindai Poller 3 Detik)
CREATE TABLE flg_otorisasi (
    id_otorisasi BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    kode_cabang VARCHAR(10) NOT NULL COMMENT 'Kode kantor cabang tempat teller bertransaksi',
    modul VARCHAR(30) NOT NULL COMMENT 'TABUNGAN | DEPOSITO | KREDIT | JURNAL',
    kode_transaksi VARCHAR(50) NOT NULL COMMENT 'Kode jenis transaksi (TRANSAKSI_TAB, TRANSAKSI_DEP_BREAK, dll)',
    no_rekening VARCHAR(30) NOT NULL,
    nama_nasabah VARCHAR(120) NOT NULL,
    nominal DECIMAL(18,2) NOT NULL,
    pesan_detail TEXT NULL COMMENT 'Rincian slip transaksi dari terminal teller',
    user_maker VARCHAR(30) NOT NULL COMMENT 'NIP / User ID teller penginput transaksi',
    otorisasi TINYINT NOT NULL DEFAULT 0 COMMENT '0=Pending (Teller Freeze), 1=Approved, 2=Rejected, 3=Expired (Teller Buka Ulang)',
    user_approver VARCHAR(30) NULL COMMENT 'NIP pejabat yang memutus tahap final',
    alasan_tolak VARCHAR(255) NULL COMMENT 'Alasan penolakan (status=2) atau keterangan SLA habis (status=3)',
    waktu_input TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    waktu_oto TIMESTAMP(3) NULL,
    PRIMARY KEY (id_otorisasi),
    KEY idx_flg_oto_poller (otorisasi, kode_cabang, waktu_input),
    CONSTRAINT chk_flg_oto_status CHECK (otorisasi IN (0, 1, 2, 3))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='22. Tabel jembatan standar pada DB Core Banking System (CBS) mitra';

SET FOREIGN_KEY_CHECKS = 1;