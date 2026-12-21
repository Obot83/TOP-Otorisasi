-- ============================================================================
-- PT TEKNOLOGI OPERATOR PRIMA — TOP AUTHORIZATION PLATFORM (MULTI-TENANT)
-- SEED DATA: KATALOG 21 JENIS TRANSAKSI & KEBIJAKAN SLA (MYSQL 8.0+)
-- Target Tabel : clients, client_transaction_types
-- Selaras      : DB-SPEC-TOP-AUTH-2026-v1.2 & PRD v1.3
-- ============================================================================

USE top_authorization_db;
SET NAMES utf8mb4;

-- ============================================================================
-- 1. PASTIKAN DATA MASTER TENANT TERSEDIA (PARENT FOREIGN KEY)
-- ============================================================================
INSERT INTO clients (
    id,
    company_id,
    name,
    short_name,
    is_cbs_enabled,
    is_top_operator_enabled,
    eod_reminder_time,
    is_active
) VALUES
(
    '11111111-1111-4111-8111-111111111101',
    'BPR-PRIMA',
    'PT BPR Prima Utama Sejahtera',
    'BPR Prima Utama',
    1,
    1,
    '16:00:00',
    1
),
(
    '11111111-1111-4111-8111-111111111102',
    'BPR-NUSANTARA',
    'PT BPR Nusantara Mandiri',
    'BPR Nusantara',
    1,
    1,
    '16:00:00',
    1
)
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    short_name = VALUES(short_name);

-- Ambil ID tenant utama (BPR-PRIMA)
SET @client_id_prima = (
    SELECT id FROM clients WHERE company_id = 'BPR-PRIMA' LIMIT 1
);

-- ============================================================================
-- 2. INSERT 21 KATALOG JENIS TRANSAKSI (CBS & TOP OPERATOR) UNTUK BPR-PRIMA
--    - Kategori CBS (17 modul)          -> sla_policy = 'STRICT_EXPIRY'
--    - Kategori TOP Operator (4 modul)  -> sla_policy = 'ESCALATE_AND_PERSIST'
-- ============================================================================
INSERT INTO client_transaction_types (
    id,
    client_id,
    tx_code,
    tx_name,
    category,
    source_system,
    sla_policy,
    min_amount_threshold,
    require_fingerprint,
    sla_value,
    sla_unit,
    sla_minutes,
    is_active
) VALUES
-- ----------------------------------------------------------------------------
-- KATEGORI 1: TABUNGAN (CBS — STRICT_EXPIRY)
-- ----------------------------------------------------------------------------
(
    UUID(), @client_id_prima,
    'TRANSAKSI_TAB', 'Penarikan Tunai Overlimit Tabungan',
    'TABUNGAN', 'CBS', 'STRICT_EXPIRY',
    10000000.00, 1, 5, 'MINUTES', 5, 1
),
(
    UUID(), @client_id_prima,
    'ECOLLECT_OPEN', 'Pembukaan Rekening e-Collect',
    'TABUNGAN', 'CBS', 'STRICT_EXPIRY',
    0.00, 0, 10, 'MINUTES', 10, 1
),
(
    UUID(), @client_id_prima,
    'ECOLLECT_TARIK', 'Penarikan Agen e-Collect Overlimit',
    'TABUNGAN', 'CBS', 'STRICT_EXPIRY',
    5000000.00, 1, 5, 'MINUTES', 5, 1
),

-- ----------------------------------------------------------------------------
-- KATEGORI 2: DEPOSITO (CBS — STRICT_EXPIRY)
-- ----------------------------------------------------------------------------
(
    UUID(), @client_id_prima,
    'TRANSAKSI_DEP_BREAK', 'Break Deposito Sebelum Jatuh Tempo',
    'DEPOSITO', 'CBS', 'STRICT_EXPIRY',
    0.00, 1, 10, 'MINUTES', 10, 1
),
(
    UUID(), @client_id_prima,
    'TRANSAKSI_DEP_CAIR', 'Pencairan Deposito Jatuh Tempo',
    'DEPOSITO', 'CBS', 'STRICT_EXPIRY',
    50000000.00, 0, 10, 'MINUTES', 10, 1
),

-- ----------------------------------------------------------------------------
-- KATEGORI 3: BATAL TRANSAKSI / VOID (CBS — STRICT_EXPIRY)
-- ----------------------------------------------------------------------------
(
    UUID(), @client_id_prima,
    'BATAL_TRANSAKSI_TAB', 'Void Transaksi Tabungan',
    'VOID', 'CBS', 'STRICT_EXPIRY',
    0.00, 1, 3, 'MINUTES', 3, 1
),
(
    UUID(), @client_id_prima,
    'BATAL_TRANSAKSI_DEP', 'Void Transaksi Deposito',
    'VOID', 'CBS', 'STRICT_EXPIRY',
    0.00, 1, 5, 'MINUTES', 5, 1
),
(
    UUID(), @client_id_prima,
    'BATAL_TRANSAKSI_KRE', 'Void Angsuran Kredit',
    'VOID', 'CBS', 'STRICT_EXPIRY',
    0.00, 1, 5, 'MINUTES', 5, 1
),
(
    UUID(), @client_id_prima,
    'BATAL_TRANSAKSI_ABA', 'Void Antar Bank Aktiva',
    'VOID', 'CBS', 'STRICT_EXPIRY',
    0.00, 1, 5, 'MINUTES', 5, 1
),
(
    UUID(), @client_id_prima,
    'HAPUS_TRANSAKSI_INV', 'Hapus Transaksi Inventaris',
    'VOID', 'CBS', 'STRICT_EXPIRY',
    0.00, 1, 15, 'MINUTES', 15, 0
),
(
    UUID(), @client_id_prima,
    'REPOSTING_JURNAL_KRE', 'Reposting Jurnal Kredit',
    'VOID', 'CBS', 'STRICT_EXPIRY',
    0.00, 1, 10, 'MINUTES', 10, 1
),

-- ----------------------------------------------------------------------------
-- KATEGORI 4: BACK DATE (CBS — STRICT_EXPIRY)
-- ----------------------------------------------------------------------------
(
    UUID(), @client_id_prima,
    'BACKDATE_TABUNGAN', 'Back Date Mutasi Tabungan',
    'BACKDATE', 'CBS', 'STRICT_EXPIRY',
    0.00, 1, 10, 'MINUTES', 10, 1
),
(
    UUID(), @client_id_prima,
    'BACKDATE_DEPOSITO', 'Back Date Valuta Deposito',
    'BACKDATE', 'CBS', 'STRICT_EXPIRY',
    0.00, 1, 10, 'MINUTES', 10, 1
),
(
    UUID(), @client_id_prima,
    'BACKDATE_KREDIT', 'Back Date Transaksi Kredit',
    'BACKDATE', 'CBS', 'STRICT_EXPIRY',
    0.00, 1, 10, 'MINUTES', 10, 1
),
(
    UUID(), @client_id_prima,
    'BACKDATE_BANK', 'Back Date Kas & Bank',
    'BACKDATE', 'CBS', 'STRICT_EXPIRY',
    0.00, 1, 10, 'MINUTES', 10, 1
),
(
    UUID(), @client_id_prima,
    'BACKDATE_INVENTARIS', 'Back Date Penyusutan Inventaris',
    'BACKDATE', 'CBS', 'STRICT_EXPIRY',
    0.00, 1, 15, 'MINUTES', 15, 0
),
(
    UUID(), @client_id_prima,
    'BACKDATE_JURNAL', 'Back Date Jurnal Umum GL',
    'BACKDATE', 'CBS', 'STRICT_EXPIRY',
    0.00, 1, 10, 'MINUTES', 10, 1
),

-- ----------------------------------------------------------------------------
-- KATEGORI 5: KREDIT / PEMBIAYAAN (TOP_OPERATOR — ESCALATE_AND_PERSIST)
-- ----------------------------------------------------------------------------
(
    UUID(), @client_id_prima,
    'APPROVAL_MEMORANDUM', 'Approval Memorandum Komite Kredit',
    'KREDIT', 'TOP_OPERATOR', 'ESCALATE_AND_PERSIST',
    100000000.00, 1, 4, 'HOURS', 240, 1
),
(
    UUID(), @client_id_prima,
    'MEMORANDUM_KREDIT', 'Usulan Pencairan Kredit Baru',
    'KREDIT', 'TOP_OPERATOR', 'ESCALATE_AND_PERSIST',
    50000000.00, 1, 3, 'HOURS', 180, 1
),
(
    UUID(), @client_id_prima,
    'PENYIMPANGAN_REJECT', 'Deviasi / Penyimpangan Kredit',
    'KREDIT', 'TOP_OPERATOR', 'ESCALATE_AND_PERSIST',
    0.00, 1, 2, 'HOURS', 120, 1
),
(
    UUID(), @client_id_prima,
    'WAIVE_PELUNASAN', 'Waive Diskon Denda & Pelunasan',
    'KREDIT', 'TOP_OPERATOR', 'ESCALATE_AND_PERSIST',
    5000000.00, 1, 30, 'MINUTES', 30, 1
)
ON DUPLICATE KEY UPDATE
    tx_name = VALUES(tx_name),
    category = VALUES(category),
    source_system = VALUES(source_system),
    sla_policy = VALUES(sla_policy),
    min_amount_threshold = VALUES(min_amount_threshold),
    require_fingerprint = VALUES(require_fingerprint),
    sla_value = VALUES(sla_value),
    sla_unit = VALUES(sla_unit),
    sla_minutes = VALUES(sla_minutes),
    is_active = VALUES(is_active);

-- ============================================================================
-- 3. REPLIKASI KATALOG 21 JENIS TRANSAKSI KE TENANT LAIN (CONTOH: BPR-NUSANTARA)
-- ============================================================================
SET @client_id_nusantara = (
    SELECT id FROM clients WHERE company_id = 'BPR-NUSANTARA' LIMIT 1
);

INSERT INTO client_transaction_types (
    id,
    client_id,
    tx_code,
    tx_name,
    category,
    source_system,
    sla_policy,
    min_amount_threshold,
    require_fingerprint,
    sla_value,
    sla_unit,
    sla_minutes,
    is_active
)
SELECT
    UUID(),
    @client_id_nusantara,
    tx_code,
    tx_name,
    category,
    source_system,
    sla_policy,
    min_amount_threshold,
    require_fingerprint,
    sla_value,
    sla_unit,
    sla_minutes,
    is_active
FROM client_transaction_types
WHERE client_id = @client_id_prima
ON DUPLICATE KEY UPDATE
    tx_name = VALUES(tx_name),
    sla_policy = VALUES(sla_policy),
    sla_value = VALUES(sla_value),
    sla_unit = VALUES(sla_unit),
    sla_minutes = VALUES(sla_minutes);

-- ============================================================================
-- 4. VERIFIKASI HASIL INSERT
-- ============================================================================
SELECT
    c.company_id,
    tt.source_system,
    tt.category,
    tt.tx_code,
    tt.tx_name,
    tt.sla_policy,
    CONCAT(tt.sla_value, ' ', tt.sla_unit, ' (', tt.sla_minutes, ' mnt)') AS batas_sla,
    tt.min_amount_threshold,
    tt.require_fingerprint,
    tt.is_active
FROM client_transaction_types tt
JOIN clients c ON c.id = tt.client_id
ORDER BY c.company_id, tt.source_system, tt.category, tt.tx_code;