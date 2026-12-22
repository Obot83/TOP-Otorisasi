// Seeded in-browser prototype database for TOP Authorization Platform.
// Mirrors backend/internal/seed so the dev team can test all flows without MySQL.

const DEMO_DB_KEY = 'top_auth_demo_db_v1';

const NOW = Date.now();
const minFromNow = (m) => new Date(NOW + m * 60 * 1000).toISOString();
const hoursAgo = (h) => new Date(NOW - h * 3600 * 1000).toISOString();
const daysFromNow = (d) => new Date(NOW + d * 86400 * 1000).toISOString().slice(0, 10);
const daysAgo = (d) => new Date(NOW - d * 86400 * 1000).toISOString().slice(0, 10);

function createInitialDb() {
  return {
    tenants: [
      {
        id: '11111111-1111-4111-8111-111111111101',
        company_id: 'BPR-PRIMA',
        name: 'PT BPR Prima Sejahtera',
        short_name: 'BPR Prima',
        is_cbs_enabled: true,
        is_top_operator_enabled: true,
        eod_reminder_time: '16:30',
      },
      {
        id: '11111111-1111-4111-8111-111111111102',
        company_id: 'BPR-NUSANTARA',
        name: 'PT BPR Nusantara Jaya',
        short_name: 'BPR Nusantara',
        is_cbs_enabled: true,
        is_top_operator_enabled: true,
        eod_reminder_time: '17:00',
      },
    ],
    branches: [
      { id: '22222222-2222-4222-8222-222222222201', client_id: '11111111-1111-4111-8111-111111111101', branch_code: 'JKT-PST', branch_name: 'KC Jakarta Pusat', region: 'Jabodetabek', is_active: true },
      { id: '22222222-2222-4222-8222-222222222202', client_id: '11111111-1111-4111-8111-111111111101', branch_code: 'SBY-01', branch_name: 'KC Surabaya Timur', region: 'Jawa Timur', is_active: true },
      { id: '22222222-2222-4222-8222-222222222203', client_id: '11111111-1111-4111-8111-111111111101', branch_code: 'BDG-01', branch_name: 'KC Bandung Dago', region: 'Jawa Barat', is_active: true },
      { id: '22222222-2222-4222-8222-222222222204', client_id: '11111111-1111-4111-8111-111111111102', branch_code: 'MDN-01', branch_name: 'KC Medan Utama', region: 'Sumatera', is_active: true },
      { id: '22222222-2222-4222-8222-222222222205', client_id: '11111111-1111-4111-8111-111111111102', branch_code: 'MKS-01', branch_name: 'KC Makassar', region: 'Sulawesi', is_active: true },
    ],
    users: [
      {
        id: '33333333-3333-4333-8333-333333333301',
        client_id: '11111111-1111-4111-8111-111111111101',
        nip: '19850101',
        username: 'admin',
        password: 'admin123',
        pin: '112233',
        full_name: 'Hendra Wijaya',
        email: 'hendra.wijaya@bprprima.co.id',
        role: 'ADMIN',
        level: 9,
        limit_per_tx: 0,
        limit_daily: 0,
        requires_pin_setup: false,
        requires_2fa: false,
        is_fingerprint_enabled: true,
        ringtone_preference: 'Chime',
        is_locked: false,
        failed_attempts: 0,
        branch_ids: ['22222222-2222-4222-8222-222222222201', '22222222-2222-4222-8222-222222222202', '22222222-2222-4222-8222-222222222203'],
        tenant_ids: ['11111111-1111-4111-8111-111111111101', '11111111-1111-4111-8111-111111111102'],
      },
      {
        id: '33333333-3333-4333-8333-333333333302',
        client_id: '11111111-1111-4111-8111-111111111101',
        nip: '19900412',
        username: 'budi',
        password: 'budi123',
        pin: '123456',
        full_name: 'Budi Santoso',
        email: 'budi.santoso@bprprima.co.id',
        role: 'SUPERVISOR',
        level: 4,
        limit_per_tx: 250000000,
        limit_daily: 1000000000,
        requires_pin_setup: false,
        requires_2fa: false,
        is_fingerprint_enabled: true,
        ringtone_preference: 'Bell',
        is_locked: false,
        failed_attempts: 0,
        branch_ids: ['22222222-2222-4222-8222-222222222201'],
        tenant_ids: ['11111111-1111-4111-8111-111111111101'],
      },
      {
        id: '33333333-3333-4333-8333-333333333303',
        client_id: '11111111-1111-4111-8111-111111111101',
        nip: '19820817',
        username: 'pincab',
        password: 'pincab123',
        pin: '654321',
        full_name: 'Siti Rahmawati',
        email: 'siti.rahmawati@bprprima.co.id',
        role: 'PINCAB',
        level: 5,
        limit_per_tx: 1000000000,
        limit_daily: 5000000000,
        requires_pin_setup: false,
        requires_2fa: true,
        is_fingerprint_enabled: true,
        ringtone_preference: 'Marimba',
        is_locked: false,
        failed_attempts: 0,
        branch_ids: ['22222222-2222-4222-8222-222222222201', '22222222-2222-4222-8222-222222222202'],
        tenant_ids: ['11111111-1111-4111-8111-111111111101', '11111111-1111-4111-8111-111111111102'],
      },
      {
        id: '33333333-3333-4333-8333-333333333304',
        client_id: '11111111-1111-4111-8111-111111111101',
        nip: '19781105',
        username: 'direksi',
        password: 'direksi123',
        pin: '998877',
        full_name: 'Drs. Bambang Sutrisno',
        email: 'bambang.sutrisno@bprprima.co.id',
        role: 'DIREKSI',
        level: 6,
        limit_per_tx: 0,
        limit_daily: 0,
        requires_pin_setup: false,
        requires_2fa: false,
        is_fingerprint_enabled: true,
        ringtone_preference: 'Chime',
        is_locked: false,
        failed_attempts: 0,
        branch_ids: ['22222222-2222-4222-8222-222222222201', '22222222-2222-4222-8222-222222222202', '22222222-2222-4222-8222-222222222203'],
        tenant_ids: ['11111111-1111-4111-8111-111111111101', '11111111-1111-4111-8111-111111111102'],
      },
      {
        id: '33333333-3333-4333-8333-333333333305',
        client_id: '11111111-1111-4111-8111-111111111101',
        nip: '19950620',
        username: 'rina',
        password: 'rina123',
        pin: '',
        full_name: 'Rina Marlina',
        email: 'rina.marlina@bprprima.co.id',
        role: 'SUPERVISOR',
        level: 4,
        limit_per_tx: 150000000,
        limit_daily: 500000000,
        requires_pin_setup: true,
        requires_2fa: false,
        is_fingerprint_enabled: false,
        ringtone_preference: 'Pop',
        is_locked: false,
        failed_attempts: 0,
        branch_ids: ['22222222-2222-4222-8222-222222222201'],
        tenant_ids: ['11111111-1111-4111-8111-111111111101'],
      },
    ],
    external_employees: [
      { nip: '19920315', full_name: 'Agus Pratama', username: 'agus.p', source_system: 'CBS', branch_code: 'JKT-PST', position: 'Head Teller', is_registered: false },
      { nip: '19940722', full_name: 'Dewi Lestari', username: 'dewi.l', source_system: 'CBS', branch_code: 'SBY-01', position: 'Credit Supervisor', is_registered: false },
      { nip: '19911108', full_name: 'Fajar Nugroho', username: 'fajar.n', source_system: 'TOP_OPERATOR', branch_code: 'BDG-01', position: 'Branch Analyst', is_registered: false },
      { nip: '19880519', full_name: 'Ratna Sari', username: 'ratna.s', source_system: 'TOP_OPERATOR', branch_code: 'JKT-PST', position: 'Operations Lead', is_registered: false },
    ],
    requests: [
      {
        id: 'TRX-CBS-2026-001',
        client_id: '11111111-1111-4111-8111-111111111101',
        branch_id: '22222222-2222-4222-8222-222222222201',
        branch_name: 'KC Jakarta Pusat',
        source_system: 'CBS',
        sla_policy: 'STRICT_5M',
        product_badge: 'TELLER OVERRIDE',
        tx_code: 'TLR-WD-OVR',
        title: 'Otorisasi Penarikan Tunai di Atas Limit Teller',
        customer_name: 'PT Maju Karya Mandiri',
        account_number: '101-002-884910',
        maker_name: 'Andi Saputra',
        maker_nip: '19930110',
        amount: 175000000,
        status: 'PENDING',
        required_level: 4,
        current_level: 4,
        target_final_level: 4,
        is_overdue: true,
        is_escalated: false,
        require_dual_auth: false,
        sla_expires_at: minFromNow(3),
        created_at: hoursAgo(0.2),
        stage_history: [
          { stage: 1, label: 'Submitted by Teller (CBS)', actor: 'Andi Saputra', at: hoursAgo(0.2), status: 'DONE' },
        ],
        attachment_categories: [
          {
            category: 'Dokumen Identitas & Slip',
            items: [
              { doc_id: 'doc-001', doc_label: 'Slip Penarikan & Spesimen TTD', file_name: 'slip_penarikan_884910.pdf', mime_type: 'application/pdf', verification_summary: 'Spesimen tanda tangan cocok dengan CIF CBS (skor 98%).' },
              { doc_id: 'doc-002', doc_label: 'KTP Pengambil Dana', file_name: 'ktp_kuasa_direksi.jpg', mime_type: 'image/jpeg', verification_summary: 'NIK terverifikasi Dukcapil & surat kuasa bermeterai.' },
            ],
          },
        ],
      },
      {
        id: 'TRX-TOP-2026-002',
        client_id: '11111111-1111-4111-8111-111111111101',
        branch_id: '22222222-2222-4222-8222-222222222202',
        branch_name: 'KC Surabaya Timur',
        source_system: 'TOP_OPERATOR',
        sla_policy: 'STANDARD_24H',
        product_badge: 'SERTIFIKAT',
        tx_code: 'CRD-CAIR-01',
        title: 'Persetujuan Pencairan Kredit Modal Kerja (Agunan SHM)',
        customer_name: 'CV Sumber Rejeki Abadi',
        account_number: '204-011-552319',
        maker_name: 'Dian Kusuma',
        maker_nip: '19910814',
        amount: 650000000,
        status: 'AWAITING_SECOND_APPROVER',
        required_level: 5,
        current_level: 5,
        target_final_level: 6,
        is_overdue: false,
        is_escalated: true,
        require_dual_auth: true,
        dual_status_label: 'Tahap 1 Disetujui Supervisor — Menunggu Pincab/Direksi',
        sla_expires_at: minFromNow(420),
        created_at: hoursAgo(3),
        credit_analysis: {
          proposed_amount: 700000000,
          analyst_rec_amount: 650000000,
          tenor_months: 36,
          monthly_installment: 22450000,
          rpc_ratio_pct: 42,
          ltv_ratio_pct: 64,
          analyst_notes: 'Agunan SHM No. 1421/Surabaya telah dinilai KJPP Rp 1,02 M. Cashflow usaha stabil 3 tahun terakhir; rekomendasi plafon Rp 650 Jt.',
        },
        stage_history: [
          { stage: 1, label: 'Analisa Kredit & Survey Selesai', actor: 'Dian Kusuma', at: hoursAgo(3), status: 'DONE' },
          { stage: 2, label: 'Approval Tahap 1 (Level 4)', actor: 'Budi Santoso', at: hoursAgo(1.5), status: 'DONE' },
        ],
        attachment_categories: [
          {
            category: 'Agunan & Legalitas',
            items: [
              { doc_id: 'doc-101', doc_label: 'Sertifikat SHM No. 1421 & PBB', file_name: 'shm_1421_sby.pdf', mime_type: 'application/pdf', verification_summary: 'Plot BPN bersih, tidak dalam sengketa/blokir.' },
              { doc_id: 'doc-102', doc_label: 'Laporan Appraisal KJPP', file_name: 'appraisal_kjpp_sumber_rejeki.pdf', mime_type: 'application/pdf', verification_summary: 'Nilai pasar Rp 1.020.000.000, likuidasi Rp 765.000.000.' },
            ],
          },
          {
            category: 'Keuangan & SLIK',
            items: [
              { doc_id: 'doc-103', doc_label: 'SLIK OJK (iDEB) Debitur & Pengurus', file_name: 'slik_cv_sumber_rejeki.pdf', mime_type: 'application/pdf', verification_summary: 'Seluruh fasilitas Kol 1 (Lancar).' },
            ],
          },
        ],
      },
      {
        id: 'TRX-TOP-2026-003',
        client_id: '11111111-1111-4111-8111-111111111101',
        branch_id: '22222222-2222-4222-8222-222222222203',
        branch_name: 'KC Bandung Dago',
        source_system: 'TOP_OPERATOR',
        sla_policy: 'STANDARD_24H',
        product_badge: 'UMI',
        tx_code: 'CRD-UMI-02',
        title: 'Otorisasi Kredit Ultra Mikro — Paket Warung Sembako',
        customer_name: 'Ibu Yanti Suryani',
        account_number: '309-004-119820',
        maker_name: 'Rizki Fauzan',
        maker_nip: '19960321',
        amount: 25000000,
        status: 'PENDING',
        required_level: 4,
        current_level: 4,
        target_final_level: 4,
        is_overdue: false,
        is_escalated: false,
        require_dual_auth: false,
        sla_expires_at: minFromNow(780),
        created_at: hoursAgo(2),
        credit_analysis: {
          proposed_amount: 25000000,
          analyst_rec_amount: 25000000,
          tenor_months: 12,
          monthly_installment: 2350000,
          rpc_ratio_pct: 34,
          ltv_ratio_pct: 50,
          analyst_notes: 'Usaha warung sembako berjalan 4 tahun di Pasar Simpang Dago. Omzet harian rata-rata Rp 1,4 Jt.',
        },
        stage_history: [
          { stage: 1, label: 'Survey Lapangan & PP1/PP2', actor: 'Rizki Fauzan', at: hoursAgo(2), status: 'DONE' },
        ],
        attachment_categories: [
          {
            category: 'Survey Lapangan',
            items: [
              { doc_id: 'doc-201', doc_label: 'Foto Lokasi Usaha & Stok', file_name: 'survey_warung_yanti.jpg', mime_type: 'image/jpeg', verification_summary: 'Geotag sesuai alamat KTP & aktif berjualan.' },
            ],
          },
        ],
      },
      {
        id: 'TRX-CBS-2026-004',
        client_id: '11111111-1111-4111-8111-111111111101',
        branch_id: '22222222-2222-4222-8222-222222222201',
        branch_name: 'KC Jakarta Pusat',
        source_system: 'CBS',
        sla_policy: 'STRICT_5M',
        product_badge: 'DEPOSITO',
        tx_code: 'DEP-BRK-01',
        title: 'Pencairan Deposito Sebelum Jatuh Tempo (Waive Penalty)',
        customer_name: 'H. Ahmad Subarjo',
        account_number: '105-880-003412',
        maker_name: 'Sari Wulandari',
        maker_nip: '19920905',
        amount: 350000000,
        status: 'PENDING',
        required_level: 5,
        current_level: 5,
        target_final_level: 5,
        is_overdue: false,
        is_escalated: false,
        require_dual_auth: false,
        sla_expires_at: minFromNow(4),
        created_at: hoursAgo(0.1),
        stage_history: [
          { stage: 1, label: 'Input Break Deposito (CBS)', actor: 'Sari Wulandari', at: hoursAgo(0.1), status: 'DONE' },
        ],
        attachment_categories: [
          {
            category: 'Dokumen Deposito',
            items: [
              { doc_id: 'doc-301', doc_label: 'Bilyet Deposito Asli', file_name: 'bilyet_350jt.pdf', mime_type: 'application/pdf', verification_summary: 'Nomor seri bilyet valid di CBS.' },
            ],
          },
        ],
      },
      {
        id: 'TRX-CBS-2026-005',
        client_id: '11111111-1111-4111-8111-111111111101',
        branch_id: '22222222-2222-4222-8222-222222222201',
        branch_name: 'KC Jakarta Pusat',
        source_system: 'CBS',
        sla_policy: 'STRICT_5M',
        product_badge: 'RTGS/SKN',
        tx_code: 'TRF-RTGS-09',
        title: 'Transfer RTGS Keluar — Pembayaran Vendor Konstruksi',
        customer_name: 'PT Bangun Persada',
        account_number: '101-009-773210',
        maker_name: 'Andi Saputra',
        maker_nip: '19930110',
        amount: 420000000,
        status: 'APPROVED',
        required_level: 5,
        current_level: 5,
        target_final_level: 5,
        is_overdue: false,
        is_escalated: false,
        require_dual_auth: false,
        sla_expires_at: hoursAgo(4),
        created_at: hoursAgo(5),
        decision: {
          decision: 'APPROVED',
          approver_name: 'Siti Rahmawati',
          approver_nip: '19820817',
          auth_method: 'FINGERPRINT',
          decided_at: hoursAgo(4.8),
        },
        stage_history: [
          { stage: 1, label: 'Input RTGS (CBS)', actor: 'Andi Saputra', at: hoursAgo(5), status: 'DONE' },
          { stage: 2, label: 'Approved by Pincab', actor: 'Siti Rahmawati', at: hoursAgo(4.8), status: 'DONE' },
        ],
        attachment_categories: [],
      },
      {
        id: 'TRX-TOP-2026-006',
        client_id: '11111111-1111-4111-8111-111111111101',
        branch_id: '22222222-2222-4222-8222-222222222202',
        branch_name: 'KC Surabaya Timur',
        source_system: 'TOP_OPERATOR',
        sla_policy: 'STANDARD_24H',
        product_badge: 'SERTIFIKAT',
        tx_code: 'CRD-CAIR-03',
        title: 'Kredit Investasi Armada Logistik',
        customer_name: 'PT Lancar Jaya Trans',
        account_number: '204-007-991002',
        maker_name: 'Dian Kusuma',
        maker_nip: '19910814',
        amount: 950000000,
        status: 'REJECTED',
        required_level: 6,
        current_level: 6,
        target_final_level: 6,
        is_overdue: false,
        is_escalated: false,
        require_dual_auth: true,
        sla_expires_at: hoursAgo(12),
        created_at: hoursAgo(18),
        decision: {
          decision: 'REJECTED',
          approver_name: 'Drs. Bambang Sutrisno',
          approver_nip: '19781105',
          auth_method: 'SECURITY_PIN',
          reject_reason: 'Rasio LTV melebihi batas kebijakan 70% dan ditemukan tunggakan Kol 2 pada SLIK pengurus.',
          decided_at: hoursAgo(14),
        },
        stage_history: [
          { stage: 1, label: 'Analisa Kredit', actor: 'Dian Kusuma', at: hoursAgo(18), status: 'DONE' },
          { stage: 2, label: 'Rejected by Direksi', actor: 'Drs. Bambang Sutrisno', at: hoursAgo(14), status: 'DONE' },
        ],
        attachment_categories: [],
      },
      {
        id: 'TRX-MDN-2026-007',
        client_id: '11111111-1111-4111-8111-111111111102',
        branch_id: '22222222-2222-4222-8222-222222222204',
        branch_name: 'KC Medan Utama',
        source_system: 'CBS',
        sla_policy: 'STRICT_5M',
        product_badge: 'TELLER OVERRIDE',
        tx_code: 'TLR-TRF-02',
        title: 'Otorisasi Pemindahbukuan Antar Rekening Korporasi',
        customer_name: 'PT Sawit Nusantara',
        account_number: '401-001-220194',
        maker_name: 'Rudi Hartono',
        maker_nip: '19940111',
        amount: 310000000,
        status: 'PENDING',
        required_level: 5,
        current_level: 5,
        target_final_level: 5,
        is_overdue: false,
        is_escalated: false,
        require_dual_auth: false,
        sla_expires_at: minFromNow(4),
        created_at: hoursAgo(0.1),
        stage_history: [
          { stage: 1, label: 'Submitted by Teller (CBS)', actor: 'Rudi Hartono', at: hoursAgo(0.1), status: 'DONE' },
        ],
        attachment_categories: [],
      },
    ],
    monitoring: {
      eod_branches: [
        { branch_id: '22222222-2222-4222-8222-222222222201', client_id: '11111111-1111-4111-8111-111111111101', branch_name: 'KC Jakarta Pusat', status: 'OPEN', pending_tx: 4, eod_status: 'ALERT_RED', last_activity: '16:12 WIB' },
        { branch_id: '22222222-2222-4222-8222-222222222202', client_id: '11111111-1111-4111-8111-111111111101', branch_name: 'KC Surabaya Timur', status: 'CLOSED', pending_tx: 0, eod_status: 'OK', last_activity: '16:05 WIB' },
        { branch_id: '22222222-2222-4222-8222-222222222203', client_id: '11111111-1111-4111-8111-111111111101', branch_name: 'KC Bandung Dago', status: 'OPEN', pending_tx: 1, eod_status: 'ALERT_RED', last_activity: '15:58 WIB' },
        { branch_id: '22222222-2222-4222-8222-222222222204', client_id: '11111111-1111-4111-8111-111111111102', branch_name: 'KC Medan Utama', status: 'OPEN', pending_tx: 2, eod_status: 'ALERT_RED', last_activity: '16:20 WIB' },
        { branch_id: '22222222-2222-4222-8222-222222222205', client_id: '11111111-1111-4111-8111-111111111102', branch_name: 'KC Makassar', status: 'CLOSED', pending_tx: 0, eod_status: 'OK', last_activity: '15:40 WIB' },
      ],
      ao_leads: [
        { id: 'lead-01', client_id: '11111111-1111-4111-8111-111111111101', branch_id: '22222222-2222-4222-8222-222222222201', branch_name: 'KC Jakarta Pusat', product_category: 'SERTIFIKAT', customer_name: 'PT Graha Sentosa', ao_name: 'Rendra Wijaya', amount: 850000000, status: 'APPROVE', period: 'MTD', updated_at: daysAgo(1) },
        { id: 'lead-02', client_id: '11111111-1111-4111-8111-111111111101', branch_id: '22222222-2222-4222-8222-222222222202', branch_name: 'KC Surabaya Timur', product_category: 'SERTIFIKAT', customer_name: 'CV Sumber Rejeki Abadi', ao_name: 'Dimas Pratama', amount: 650000000, status: 'SURVEY', period: 'MTD', updated_at: daysAgo(0) },
        { id: 'lead-03', client_id: '11111111-1111-4111-8111-111111111101', branch_id: '22222222-2222-4222-8222-222222222203', branch_name: 'KC Bandung Dago', product_category: 'SERTIFIKAT', customer_name: 'Bpk. Gunawan Tan', ao_name: 'Nadia Putri', amount: 400000000, status: 'PROSPECT', period: 'MTD', updated_at: daysAgo(2) },
        { id: 'lead-04', client_id: '11111111-1111-4111-8111-111111111101', branch_id: '22222222-2222-4222-8222-222222222201', branch_name: 'KC Jakarta Pusat', product_category: 'UMI', customer_name: 'Warung Berkah Ibu Ani', ao_name: 'Rendra Wijaya', amount: 20000000, status: 'PP2', period: 'MTD', updated_at: daysAgo(0) },
        { id: 'lead-05', client_id: '11111111-1111-4111-8111-111111111101', branch_id: '22222222-2222-4222-8222-222222222203', branch_name: 'KC Bandung Dago', product_category: 'UMI', customer_name: 'Ibu Yanti Suryani', ao_name: 'Nadia Putri', amount: 25000000, status: 'APPROVE', period: 'MTD', updated_at: daysAgo(1) },
        { id: 'lead-06', client_id: '11111111-1111-4111-8111-111111111101', branch_id: '22222222-2222-4222-8222-222222222202', branch_name: 'KC Surabaya Timur', product_category: 'UMI', customer_name: 'Kios Kopi Cak Man', ao_name: 'Dimas Pratama', amount: 15000000, status: 'PP1', period: 'MTD', updated_at: daysAgo(2) },
      ],
      menunggak: [
        { id: 'ew-1', client_id: '11111111-1111-4111-8111-111111111101', branch_id: '22222222-2222-4222-8222-222222222201', branch_name: 'KC Jakarta Pusat', customer_name: 'UD Jaya Makmur', product_name: 'Kredit Modal Kerja', dpd: 18, kol: 2, principal_due: 14500000, interest_due: 3200000, due_date: daysAgo(18) },
        { id: 'ew-2', client_id: '11111111-1111-4111-8111-111111111101', branch_id: '22222222-2222-4222-8222-222222222202', branch_name: 'KC Surabaya Timur', customer_name: 'Bpk. Slamet Riyadi', product_name: 'Kredit UMI', dpd: 9, kol: 1, principal_due: 1850000, interest_due: 410000, due_date: daysAgo(9) },
      ],
      jtp_h7: [
        { id: 'jtp-1', client_id: '11111111-1111-4111-8111-111111111101', branch_id: '22222222-2222-4222-8222-222222222201', branch_name: 'KC Jakarta Pusat', customer_name: 'PT Karya Utama', amount: 450000000, start_date: daysAgo(358), due_date: daysFromNow(5), days_left: 5 },
      ],
      deposito_h7: [
        { id: 'dep-1', client_id: '11111111-1111-4111-8111-111111111101', branch_id: '22222222-2222-4222-8222-222222222203', branch_name: 'KC Bandung Dago', customer_name: 'Ibu Ratna Dewi', amount: 250000000, open_date: daysAgo(86), due_date: daysFromNow(4), days_left: 4 },
      ],
    },
    audit_logs: [
      { id: 'aud-1', client_id: '11111111-1111-4111-8111-111111111101', actor_name: 'Siti Rahmawati', actor_nip: '19820817', action: 'APPROVE_TRANSACTION', target: 'TRX-CBS-2026-005', detail: 'Disetujui via FINGERPRINT (Rp 420.000.000)', created_at: hoursAgo(4.8) },
      { id: 'aud-2', client_id: '11111111-1111-4111-8111-111111111101', actor_name: 'Drs. Bambang Sutrisno', actor_nip: '19781105', action: 'REJECT_TRANSACTION', target: 'TRX-TOP-2026-006', detail: 'Ditolak: Rasio LTV melebihi batas kebijakan 70%', created_at: hoursAgo(14) },
      { id: 'aud-3', client_id: '11111111-1111-4111-8111-111111111101', actor_name: 'Hendra Wijaya', actor_nip: '19850101', action: 'SEED_PROTOTYPE', target: 'SYSTEM', detail: 'Inisialisasi database prototype TOP Authorization v1.2', created_at: hoursAgo(24) },
    ],
    otp_challenges: {},
    sessions: {},
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(DEMO_DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const fresh = createInitialDb();
  saveDb(fresh);
  return fresh;
}

function saveDb(db) {
  try {
    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
  } catch {}
}

export function resetDemoDatabase() {
  const fresh = createInitialDb();
  saveDb(fresh);
  return fresh;
}

function makeHttpError(status, code, message, extra = {}) {
  const err = new Error(message);
  err.status = status;
  err.code = code;
  err.data = { code, message, ...extra };
  return err;
}

function getCurrentUserAndTenant(db) {
  const token = localStorage.getItem('top_auth_token') || '';
  const sessionRaw = localStorage.getItem('top_auth_session');
  let userId = null;
  let companyId = localStorage.getItem('top_auth_company_id') || 'BPR-PRIMA';

  if (token.startsWith('demo-jwt:')) {
    const parts = token.split(':');
    userId = parts[1];
    companyId = parts[2] || companyId;
  } else if (sessionRaw) {
    try {
      const parsed = JSON.parse(sessionRaw);
      userId = parsed?.user?.id;
      companyId = parsed?.active_tenant?.company_id || companyId;
    } catch {}
  }

  const user = db.users.find((u) => u.id === userId);
  const tenant = db.tenants.find((t) => t.company_id === companyId) || db.tenants[0];
  return { user, tenant };
}

function buildAuthPayload(db, user, tenant) {
  const accessToken = `demo-jwt:${user.id}:${tenant.company_id}`;
  const availableTenants = db.tenants.filter((t) => user.tenant_ids.includes(t.id));
  return {
    access_token: accessToken,
    requires_pin_setup: user.requires_pin_setup,
    requires_2fa: false,
    user: {
      id: user.id,
      nip: user.nip,
      username: user.username,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      level: user.level,
      is_fingerprint_enabled: user.is_fingerprint_enabled,
      ringtone_preference: user.ringtone_preference,
    },
    active_tenant: tenant,
    available_tenants: availableTenants,
  };
}

function addAudit(db, clientId, user, action, target, detail) {
  db.audit_logs.unshift({
    id: 'aud-' + Date.now(),
    client_id: clientId,
    actor_name: user?.full_name || 'System',
    actor_nip: user?.nip || '-',
    action,
    target,
    detail,
    created_at: new Date().toISOString(),
  });
}

export async function mockApiRequest(path, options = {}) {
  // Small realistic latency for prototype feel
  await new Promise((r) => setTimeout(r, 120));

  const db = loadDb();
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const [pathname, queryString = ''] = path.split('?');
  const params = new URLSearchParams(queryString);

  // --- AUTH ---
  if (pathname === '/auth/bind-company' && method === 'POST') {
    const cid = (body.company_id || '').trim().toUpperCase();
    const tenant = db.tenants.find((t) => t.company_id === cid);
    if (!tenant) {
      throw makeHttpError(404, 'TENANT_NOT_FOUND', `Kode perusahaan "${cid}" tidak ditemukan. Gunakan BPR-PRIMA atau BPR-NUSANTARA.`);
    }
    return { success: true, message: 'Perangkat berhasil terhubung', data: { tenant } };
  }

  if (pathname === '/auth/login' && method === 'POST') {
    const cid = (body.company_id || 'BPR-PRIMA').trim().toUpperCase();
    const tenant = db.tenants.find((t) => t.company_id === cid) || db.tenants[0];
    const user = db.users.find((u) => u.username.toLowerCase() === (body.username || '').trim().toLowerCase());
    if (!user || !user.tenant_ids.includes(tenant.id)) {
      throw makeHttpError(401, 'INVALID_CREDENTIALS', 'Username atau password salah.');
    }
    if (user.is_locked) {
      throw makeHttpError(423, 'ACCOUNT_LOCKED_BRUTE_FORCE', 'Akun terkunci karena salah password/PIN berulang. Hubungi Admin.');
    }
    if (user.password !== body.password) {
      user.failed_attempts = (user.failed_attempts || 0) + 1;
      if (user.failed_attempts >= 5) {
        user.is_locked = true;
        saveDb(db);
        throw makeHttpError(423, 'ACCOUNT_LOCKED_BRUTE_FORCE', 'Akun dikunci otomatis setelah 5x gagal login.');
      }
      saveDb(db);
      throw makeHttpError(401, 'INVALID_CREDENTIALS', 'Username atau password salah.', { remaining_attempts: 5 - user.failed_attempts });
    }
    user.failed_attempts = 0;

    if (user.requires_2fa) {
      const challengeId = 'otp-' + Date.now();
      db.otp_challenges[challengeId] = { userId: user.id, companyId: tenant.company_id, code: '123456' };
      saveDb(db);
      return {
        success: true,
        message: 'OTP dikirim (Prototype kode OTP: 123456)',
        data: { requires_2fa: true, otp_challenge_id: challengeId },
      };
    }

    saveDb(db);
    return { success: true, message: 'Login berhasil', data: buildAuthPayload(db, user, tenant) };
  }

  if (pathname === '/auth/otp/verify' && method === 'POST') {
    const ch = db.otp_challenges[body.otp_challenge_id];
    if (!ch || (body.otp_code !== '123456' && body.otp_code !== ch.code)) {
      throw makeHttpError(401, 'INVALID_OTP', 'Kode OTP salah (gunakan 123456 untuk prototype).');
    }
    const user = db.users.find((u) => u.id === ch.userId);
    const tenant = db.tenants.find((t) => t.company_id === ch.companyId) || db.tenants[0];
    delete db.otp_challenges[body.otp_challenge_id];
    saveDb(db);
    return { success: true, message: 'OTP terverifikasi', data: buildAuthPayload(db, user, tenant) };
  }

  if (pathname === '/auth/pin/setup' && method === 'POST') {
    const { user, tenant } = getCurrentUserAndTenant(db);
    if (!user) throw makeHttpError(401, 'UNAUTHORIZED', 'Sesi tidak valid.');
    if (!/^\d{6}$/.test(body.new_pin || '') || body.new_pin !== body.confirm_pin) {
      throw makeHttpError(400, 'INVALID_PIN', 'PIN wajib 6 digit angka dan cocok.');
    }
    user.pin = body.new_pin;
    user.requires_pin_setup = false;
    addAudit(db, tenant.id, user, 'SETUP_PIN', user.username, 'Aktivasi Security PIN 6-digit');
    saveDb(db);
    return { success: true, message: 'PIN berhasil disimpan', data: buildAuthPayload(db, user, tenant) };
  }

  if (pathname === '/auth/switch-tenant' && method === 'POST') {
    const { user } = getCurrentUserAndTenant(db);
    if (!user) throw makeHttpError(401, 'UNAUTHORIZED', 'Sesi tidak valid.');
    const tenant = db.tenants.find((t) => t.company_id === body.company_id);
    if (!tenant || !user.tenant_ids.includes(tenant.id)) {
      throw makeHttpError(403, 'FORBIDDEN', 'Anda tidak memiliki akses ke tenant ini.');
    }
    return { success: true, message: 'Tenant diganti', data: buildAuthPayload(db, user, tenant) };
  }

  if (pathname === '/auth/logout' && method === 'POST') {
    return { success: true, message: 'Logout berhasil', data: {} };
  }

  // Protected routes below
  const { user, tenant } = getCurrentUserAndTenant(db);
  if (!user) {
    throw makeHttpError(401, 'UNAUTHORIZED', 'Sesi berakhir, silakan login ulang.');
  }

  // --- DASHBOARD ---
  if (pathname === '/dashboard/summary' && method === 'GET') {
    const tenantReqs = db.requests.filter((r) => r.client_id === tenant.id);
    const pendingList = tenantReqs.filter((r) => ['PENDING', 'AWAITING_SECOND_APPROVER'].includes(r.status));
    const redAlerts = db.monitoring.eod_branches.filter((b) => b.client_id === tenant.id && b.eod_status === 'ALERT_RED').length;
    return {
      success: true,
      data: {
        tenant: {
          short_name: tenant.short_name,
          is_cbs_enabled: tenant.is_cbs_enabled,
          is_top_operator_enabled: tenant.is_top_operator_enabled,
          eod_reminder_time: tenant.eod_reminder_time,
        },
        stats: {
          pending: pendingList.length,
          approved: tenantReqs.filter((r) => r.status === 'APPROVED').length,
          rejected: tenantReqs.filter((r) => r.status === 'REJECTED').length,
          expired: tenantReqs.filter((r) => r.status === 'EXPIRED').length,
        },
        authority: {
          role: user.role,
          level: user.level,
          limit_per_tx: user.limit_per_tx,
          limit_daily: user.limit_daily,
        },
        eod_banner: {
          visible: tenant.is_cbs_enabled && redAlerts > 0,
          red_alert_count: redAlerts,
          cutoff_time: `${tenant.eod_reminder_time} WIB`,
        },
        top_queue: pendingList.slice(0, 3),
      },
    };
  }

  // --- AUTHORIZATION QUEUES & DETAIL ---
  if (pathname === '/authorization/requests' && method === 'GET') {
    const status = params.get('status') || 'QUEUE';
    const source = params.get('source') || 'ALL';
    const filtered = db.requests.filter((r) => {
      if (r.client_id !== tenant.id) return false;
      if (source !== 'ALL' && r.source_system !== source) return false;
      const isPending = ['PENDING', 'AWAITING_SECOND_APPROVER'].includes(r.status);
      return status === 'QUEUE' ? isPending : !isPending;
    });
    return { success: true, data: { requests: filtered } };
  }

  const reqDetailMatch = pathname.match(/^\/authorization\/requests\/([^/]+)$/);
  if (reqDetailMatch && method === 'GET') {
    const req = db.requests.find((r) => r.id === reqDetailMatch[1]);
    if (!req) throw makeHttpError(404, 'NOT_FOUND', 'Transaksi tidak ditemukan.');
    const remSec = Math.max(0, Math.floor((new Date(req.sla_expires_at).getTime() - Date.now()) / 1000));
    return {
      success: true,
      data: {
        id: req.id,
        source_system: req.source_system,
        sla_policy: req.sla_policy,
        product_badge: req.product_badge,
        tx_code: req.tx_code,
        title: req.title,
        amount: req.amount,
        status: req.status,
        customer: { name: req.customer_name, account_number: req.account_number },
        branch: { id: req.branch_id, name: req.branch_name },
        maker: { name: req.maker_name, nip: req.maker_nip },
        sla: { is_overdue: req.is_overdue, remaining_seconds: remSec },
        staging: {
          current_level: req.current_level,
          target_final_level: req.target_final_level,
          stage_history: req.stage_history || [],
        },
        dual_authorization: {
          required: req.require_dual_auth,
          status_label: req.dual_status_label || '',
        },
        credit_analysis: req.credit_analysis || null,
        attachment_categories: req.attachment_categories || [],
        decision: req.decision || null,
      },
    };
  }

  const attMatch = pathname.match(/^\/authorization\/requests\/([^/]+)\/attachments\/([^/]+)$/);
  if (attMatch && method === 'GET') {
    const req = db.requests.find((r) => r.id === attMatch[1]);
    const doc = (req?.attachment_categories || []).flatMap((c) => c.items).find((i) => i.doc_id === attMatch[2]);
    if (!doc) throw makeHttpError(404, 'NOT_FOUND', 'Lampiran tidak ditemukan.');
    return { success: true, data: doc };
  }

  const approveMatch = pathname.match(/^\/authorization\/requests\/([^/]+)\/approve$/);
  if (approveMatch && method === 'POST') {
    const req = db.requests.find((r) => r.id === approveMatch[1]);
    if (!req) throw makeHttpError(404, 'NOT_FOUND', 'Transaksi tidak ditemukan.');
    if (body.auth_method === 'SECURITY_PIN' && body.pin !== user.pin) {
      throw makeHttpError(401, 'INVALID_PIN', 'Security PIN 6-digit salah.');
    }
    req.status = 'APPROVED';
    req.decision = {
      decision: 'APPROVED',
      approver_name: user.full_name,
      approver_nip: user.nip,
      auth_method: body.auth_method || 'SECURITY_PIN',
      decided_at: new Date().toISOString(),
    };
    req.stage_history = [
      ...(req.stage_history || []),
      { stage: (req.stage_history?.length || 0) + 1, label: `Approved by ${user.role}`, actor: user.full_name, at: new Date().toISOString(), status: 'DONE' },
    ];
    addAudit(db, tenant.id, user, 'APPROVE_TRANSACTION', req.id, `Disetujui via ${req.decision.auth_method}`);
    saveDb(db);
    return { success: true, message: `Transaksi ${req.id} berhasil disetujui.`, data: { status: req.status } };
  }

  const rejectMatch = pathname.match(/^\/authorization\/requests\/([^/]+)\/reject$/);
  if (rejectMatch && method === 'POST') {
    const req = db.requests.find((r) => r.id === rejectMatch[1]);
    if (!req) throw makeHttpError(404, 'NOT_FOUND', 'Transaksi tidak ditemukan.');
    if (body.pin !== user.pin) {
      throw makeHttpError(401, 'INVALID_PIN', 'Security PIN 6-digit salah.');
    }
    req.status = 'REJECTED';
    req.decision = {
      decision: 'REJECTED',
      approver_name: user.full_name,
      approver_nip: user.nip,
      auth_method: 'SECURITY_PIN',
      reject_reason: body.reject_reason,
      decided_at: new Date().toISOString(),
    };
    req.stage_history = [
      ...(req.stage_history || []),
      { stage: (req.stage_history?.length || 0) + 1, label: `Rejected by ${user.role}`, actor: user.full_name, at: new Date().toISOString(), status: 'DONE' },
    ];
    addAudit(db, tenant.id, user, 'REJECT_TRANSACTION', req.id, `Ditolak: ${body.reject_reason}`);
    saveDb(db);
    return { success: true, message: `Transaksi ${req.id} telah ditolak.`, data: { status: req.status } };
  }

  // --- MONITORING ---
  if (pathname === '/monitoring/overview' && method === 'GET') {
    const branchId = params.get('branch_id') || 'ALL';
    const tenantBranches = db.branches.filter((b) => b.client_id === tenant.id);
    const eodBranches = db.monitoring.eod_branches.filter(
      (b) => b.client_id === tenant.id && (branchId === 'ALL' || b.branch_id === branchId)
    );
    return {
      success: true,
      data: {
        filters_applied: { branch_id: branchId, access_scope: user.role === 'DIREKSI' || user.role === 'ADMIN' ? 'Semua Cabang' : 'Cabang Terdaftar' },
        available_branches: tenantBranches.map((b) => ({ id: b.id, name: b.branch_name, code: b.branch_code })),
        eod_cbs_status: {
          visible: tenant.is_cbs_enabled,
          cutoff_time: `${tenant.eod_reminder_time} WIB`,
          branches: eodBranches,
        },
      },
    };
  }

  if (pathname === '/monitoring/ao-leads' && method === 'GET') {
    const prod = params.get('product_category') || 'SERTIFIKAT';
    const branchId = params.get('branch_id') || 'ALL';
    const leads = db.monitoring.ao_leads.filter(
      (l) => l.client_id === tenant.id && l.product_category === prod && (branchId === 'ALL' || l.branch_id === branchId)
    );
    return { success: true, data: { leads } };
  }

  if (pathname === '/monitoring/early-warning' && method === 'GET') {
    const branchId = params.get('branch_id') || 'ALL';
    const byBranch = (item) => item.client_id === tenant.id && (branchId === 'ALL' || item.branch_id === branchId);
    return {
      success: true,
      data: {
        menunggak: db.monitoring.menunggak.filter(byBranch),
        jtp_h7: db.monitoring.jtp_h7.filter(byBranch),
        deposito_h7: db.monitoring.deposito_h7.filter(byBranch),
      },
    };
  }

  // --- PROFILE ---
  if (pathname === '/profile/preferences' && method === 'PATCH') {
    if (body.ringtone_preference !== undefined) user.ringtone_preference = body.ringtone_preference;
    if (body.is_fingerprint_enabled !== undefined) user.is_fingerprint_enabled = body.is_fingerprint_enabled;
    saveDb(db);
    return { success: true, message: 'Preferensi disimpan', data: { user } };
  }

  // --- ADMIN ---
  if (pathname === '/admin/users' && method === 'GET') {
    return { success: true, data: { users: db.users } };
  }
  if (pathname === '/admin/branches' && method === 'GET') {
    return { success: true, data: { branches: db.branches.filter((b) => b.client_id === tenant.id) } };
  }
  if (pathname === '/admin/audit-logs' && method === 'GET') {
    return { success: true, data: { audit_logs: db.audit_logs.filter((a) => a.client_id === tenant.id) } };
  }
  if (pathname === '/admin/source-systems' && method === 'PUT') {
    tenant.is_cbs_enabled = !!body.is_cbs_enabled;
    tenant.is_top_operator_enabled = !!body.is_top_operator_enabled;
    addAudit(db, tenant.id, user, 'UPDATE_SOURCE_SYSTEMS', tenant.company_id, `CBS=${tenant.is_cbs_enabled}, TOP=${tenant.is_top_operator_enabled}`);
    saveDb(db);
    return { success: true, message: 'Source systems diperbarui', data: { tenant } };
  }
  if (pathname === '/admin/external-employees' && method === 'GET') {
    const src = params.get('source_system') || 'CBS';
    return { success: true, data: { employees: db.external_employees.filter((e) => e.source_system === src) } };
  }
  if (pathname === '/admin/users' && method === 'POST') {
    const newUser = {
      id: '33333333-3333-4333-8333-' + Date.now(),
      client_id: tenant.id,
      nip: body.nip,
      username: body.username,
      password: body.password || '123456',
      pin: '',
      full_name: body.full_name,
      email: body.email,
      role: body.role || 'SUPERVISOR',
      level: Number(body.level || 4),
      limit_per_tx: Number(body.limit_per_tx || 0),
      limit_daily: Number(body.limit_daily || 0),
      requires_pin_setup: true,
      requires_2fa: false,
      is_fingerprint_enabled: false,
      ringtone_preference: 'Chime',
      is_locked: false,
      failed_attempts: 0,
      branch_ids: body.branch_ids || [],
      tenant_ids: [tenant.id],
    };
    db.users.push(newUser);
    const ext = db.external_employees.find((e) => e.nip === body.nip);
    if (ext) ext.is_registered = true;
    addAudit(db, tenant.id, user, 'CREATE_USER', newUser.username, `User baru role ${newUser.role}`);
    saveDb(db);
    return { success: true, message: 'User berhasil ditambahkan', data: { user: newUser } };
  }

  const userResetPinMatch = pathname.match(/^\/admin\/users\/([^/]+)\/reset-pin$/);
  if (userResetPinMatch && method === 'POST') {
    const target = db.users.find((u) => u.id === userResetPinMatch[1]);
    if (!target) throw makeHttpError(404, 'NOT_FOUND', 'User tidak ditemukan.');
    target.pin = '';
    target.requires_pin_setup = true;
    addAudit(db, tenant.id, user, 'RESET_PIN', target.username, 'Reset PIN oleh Admin');
    saveDb(db);
    return { success: true, message: `PIN untuk ${target.username} telah direset.` };
  }

  const userUnlockMatch = pathname.match(/^\/admin\/users\/([^/]+)\/unlock-device$/);
  if (userUnlockMatch && method === 'POST') {
    const target = db.users.find((u) => u.id === userUnlockMatch[1]);
    if (!target) throw makeHttpError(404, 'NOT_FOUND', 'User tidak ditemukan.');
    target.is_locked = false;
    target.failed_attempts = 0;
    addAudit(db, tenant.id, user, 'UNLOCK_DEVICE', target.username, 'Buka kunci akun/perangkat');
    saveDb(db);
    return { success: true, message: `Akun ${target.username} berhasil dibuka kembali.` };
  }

  const userUpdateMatch = pathname.match(/^\/admin\/users\/([^/]+)$/);
  if (userUpdateMatch && method === 'PUT') {
    const target = db.users.find((u) => u.id === userUpdateMatch[1]);
    if (!target) throw makeHttpError(404, 'NOT_FOUND', 'User tidak ditemukan.');
    Object.assign(target, body);
    addAudit(db, tenant.id, user, 'UPDATE_USER', target.username, `Role=${target.role}, Level=${target.level}`);
    saveDb(db);
    return { success: true, message: 'Data user diperbarui', data: { user: target } };
  }

  throw makeHttpError(404, 'NOT_FOUND', `Prototype endpoint belum tersedia: ${method} ${pathname}`);
}
