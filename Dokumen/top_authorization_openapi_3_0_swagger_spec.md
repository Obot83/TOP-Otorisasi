openapi: 3.0.3
info:
  title: TOP Authorization Platform API (Multi-Tenant)
  version: 1.2.0
  description: |
    Spesifikasi kontrak REST API Gateway untuk **TOP Authorization Platform (Multi-Tenant)** milik PT Teknologi Operator Prima.
    Mencakup seluruh modul pada PRD v1.3, API Contract v1.2, dan Database Specification v1.2:
    - **Modul 1**: Company Binding, Login, OTP 2FA, Standarisasi Sidik Jari (Fingerprint) + Security PIN 6-Digit, Proteksi Brute-Force (5x Login / 3x PIN), dan Validasi `requires_pin_setup`.
    - **Modul 2**: Dashboard, Antrean & Detail Transaksi (`CBS` `STRICT_EXPIRY` vs `TOP Operator` `ESCALATE_AND_PERSIST`), Sinkronisasi Dua Kanal (Backoffice Web vs Mobile *read-only*), Anti Self-Approval, dan 4 Kategori Lampiran.
    - **Modul 3**: Eksekusi Persetujuan Berjenjang (`Staging L4->L5->L6`), Dual Authorization (*Four-Eyes Principle*), dan Penolakan khusus Security PIN 6-Digit (`Stop Staging`).
    - **Modul 4**: Monitoring Eksekutif (Produk Sertifikat vs UMI, Pembatasan Cabang L4/L5/L6, Status EOD CBS 16.00 WIB, SLA Pipeline 4 Tahapan, & Kolektibilitas DPD) serta Integrasi CBS/TOP Operator.
    - **Modul 5**: Konsol Administrator (Saklar Sumber minimal 1 aktif, Master 21 Transaksi & SLA Menit/Jam, Reset PIN, Unlock Akun/Perangkat, Log Outbox & Manual Re-Trigger, Limit, Delegasi, Emergency Override, & Immutable Audit Trail).
  contact:
    name: Deni Permana Riyadi — Product Owner / System Architect
    email: api-support@operatorprima.co.id

servers:
  - url: https://api-auth.operatorprima.co.id/api/v1
    description: Production SaaS API Gateway (TLS 1.3)
  - url: https://staging-api-auth.operatorprima.co.id/api/v1
    description: Staging Environment

tags:
  - name: Modul 1 - Autentikasi & Keamanan Akun
    description: Aktivasi perangkat (Company ID), login, 2FA OTP, setup PIN wajib, dan user federation lintas tenant.
  - name: Modul 2 - Beranda & Antrean Otorisasi
    description: Ringkasan statistik, antrean CBS vs TOP Operator, detail transaksi, dan pre-signed URL lampiran 4 kategori.
  - name: Modul 3 - Eksekusi Persetujuan & Penolakan
    description: Alur Flow 4.2 (Approve Dual Auth / Staging / Final) dan Flow 4.3 (Reject PIN-Only & Stop Staging).
  - name: Modul 4 - Monitoring Eksekutif & Integrasi
    description: Monitoring produk Sertifikat vs UMI, hierarki L4-L6, EOD CBS, Poller Sync, SLA Evaluator, dan Webhook M2M.
  - name: Modul 5 - Konsol Administrator & Outbox
    description: Manajemen saklar sistem sumber, katalog 21 transaksi, user security (Reset PIN / Unlock), Outbox Re-Trigger, dan Audit Trail.
  - name: Profil & Sistem
    description: Preferensi keamanan profil pengguna dan pengecekan kesehatan jaringan (offline cache fallback).

components:
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
      description: Token JWT berisi klaim `user_id`, `nip`, `client_id`, `role`, `level`, dan `device_id`.
    HmacSignatureAuth:
      type: apiKey
      in: header
      name: X-Signature-HMAC-SHA256
      description: Tanda tangan HMAC-SHA256 payload untuk komunikasi machine-to-machine (CBS Poller & TOP Operator).

  parameters:
    DeviceIdHeader:
      name: X-Device-ID
      in: header
      required: true
      schema:
        type: string
        example: dev-android-99481a7c2f
      description: Identifier unik perangkat seluler yang terikat.
    IdempotencyKeyHeader:
      name: X-Idempotency-Key
      in: header
      required: true
      schema:
        type: string
        format: uuid
        example: 550e8400-e29b-41d4-a716-446655440000
      description: Kunci idempotensi UUID v4 untuk mencegah eksekusi transaksi ganda akibat retry jaringan.
    AppVersionHeader:
      name: X-App-Version
      in: header
      required: false
      schema:
        type: string
        example: 1.2.0
    TimestampHeader:
      name: X-Timestamp
      in: header
      required: true
      schema:
        type: string
        format: date-time
        example: "2026-11-30T19:00:00+07:00"
      description: Timestamp ISO-8601 permintaan integrasi (toleransi maksimal 30 detik untuk anti-replay).
    RequestIdPath:
      name: id
      in: path
      required: true
      schema:
        type: string
        example: TRX-9083
      description: Nomor tiket otorisasi terpusat.

  schemas:
    StandardSuccessEnvelope:
      type: object
      required: [success, code, message, timestamp]
      properties:
        success:
          type: boolean
          example: true
        code:
          type: string
          example: OK
        message:
          type: string
          example: Permintaan berhasil diproses
        timestamp:
          type: string
          format: date-time
          example: "2026-11-30T19:05:00+07:00"

    StandardErrorEnvelope:
      type: object
      required: [success, code, message, timestamp]
      properties:
        success:
          type: boolean
          example: false
        code:
          type: string
          enum:
            - BAD_REQUEST
            - VALIDATION_ERROR
            - UNAUTHORIZED
            - TOKEN_EXPIRED
            - SELF_APPROVAL_FORBIDDEN
            - ACCOUNT_LOCKED_BRUTE_FORCE
            - PIN_SETUP_REQUIRED
            - RESOURCE_NOT_FOUND
            - TICKET_EXPIRED_STRICT_CBS
            - ALREADY_PROCESSED_VIA_WEB
            - GATEWAY_TIMEOUT
            - CBS_UNREACHABLE
          example: ACCOUNT_LOCKED_BRUTE_FORCE
        message:
          type: string
          example: Akun & perangkat terkunci otomatis setelah 5x gagal login. Hubungi Administrator.
        timestamp:
          type: string
          format: date-time
          example: "2026-11-30T19:05:00+07:00"
        errors:
          type: object
          nullable: true

    UserProfile:
      type: object
      properties:
        id:
          type: string
          example: usr-002
        nip:
          type: string
          example: "19900412"
        name:
          type: string
          example: Budi Santoso
        role:
          type: string
          enum: [MAKER, SUPERVISOR, PINCAB, DIREKSI, ADMIN]
          example: SUPERVISOR
        level:
          type: integer
          example: 4
        is_fingerprint_enabled:
          type: boolean
          example: true
        is_2fa_enabled:
          type: boolean
          example: false
        requires_pin_setup:
          type: boolean
          example: false
        limit_per_tx:
          type: number
          example: 50000000
        limit_daily:
          type: number
          example: 250000000
        branch_ids:
          type: array
          items:
            type: string
          example: ["c1", "c2"]
        accessible_tenants:
          type: array
          items:
            type: object
            properties:
              company_id:
                type: string
                example: BPR-PRIMA
              name:
                type: string
                example: PT BPR Prima Utama Sejahtera

    AuthorizationRequestSummary:
      type: object
      properties:
        id:
          type: string
          example: TRX-9083
        source_system:
          type: string
          enum: [CBS, TOP_OPERATOR]
          example: TOP_OPERATOR
        sla_policy:
          type: string
          enum: [STRICT_EXPIRY, ESCALATE_AND_PERSIST]
          example: ESCALATE_AND_PERSIST
        product_badge:
          type: string
          nullable: true
          example: Approval Memorandum - Produk Sertifikat (SHM/SHGB)
        transaction_code:
          type: string
          example: MEMORANDUM_KREDIT
        title:
          type: string
          example: Usulan Pencairan Kredit Modal Kerja
        customer_name:
          type: string
          example: CV Baja Makmur Sentosa
        account_number:
          type: string
          example: 305-012-776100
        amount:
          type: number
          example: 420000000
        branch_id:
          type: string
          example: c2
        branch_name:
          type: string
          example: KC Surabaya Timur (SBY-01)
        required_level:
          type: integer
          example: 5
        dual_auth:
          type: boolean
          example: true
        status:
          type: string
          enum:
            - PENDING
            - AWAITING_SECOND_APPROVER
            - APPROVED
            - REJECTED
            - EXPIRED
            - WEB_PROCESSED
          example: AWAITING_SECOND_APPROVER
        is_overdue:
          type: boolean
          example: false
        is_escalated:
          type: boolean
          example: false
        sla_expires_at:
          type: string
          format: date-time
        remaining_seconds:
          type: integer
          example: 90

    AuthorizationRequestDetail:
      allOf:
        - $ref: "#/components/schemas/AuthorizationRequestSummary"
        - type: object
          properties:
            description:
              type: string
              example: Pencairan fasilitas kredit modal kerja komersial tahap I dengan agunan sertifikat SHM No. 1182/Gubeng.
            maker:
              type: object
              properties:
                nip:
                  type: string
                  example: "19920904"
                name:
                  type: string
                  example: Agus Setiawan (Account Officer)
            dual_channel_sync:
              type: object
              properties:
                processed_via_web:
                  type: boolean
                  example: false
                web_decision:
                  type: string
                  nullable: true
                  enum: [APPROVED, REJECTED, null]
                read_only:
                  type: boolean
                  example: false
                banner_message:
                  type: string
                  nullable: true
                  example: Sudah diproses melalui Backoffice Web TOP Operator.
            dual_authorization:
              type: object
              properties:
                required:
                  type: boolean
                  example: true
                status_label:
                  type: string
                  example: Menunggu Approver ke-2
                first_approver:
                  type: object
                  nullable: true
                  properties:
                    user_id:
                      type: string
                      example: u1
                    name:
                      type: string
                      example: Hendra Wijaya (Plt. Komite)
                    auth_method:
                      type: string
                      enum: [FINGERPRINT, SECURITY_PIN]
                      example: FINGERPRINT
                    approved_at:
                      type: string
                      format: date-time
            staging:
              type: object
              properties:
                current_level:
                  type: integer
                  example: 5
                target_final_level:
                  type: integer
                  example: 5
                staging_stopped:
                  type: boolean
                  example: false
                stage_history:
                  type: array
                  items:
                    type: object
                    properties:
                      level:
                        type: integer
                      approver_name:
                        type: string
                      auth_method:
                        type: string
                      approved_at:
                        type: string
                        format: date-time
            credit_analysis:
              type: object
              nullable: true
              properties:
                proposed_amount:
                  type: number
                  example: 500000000
                analyst_recommendation_amount:
                  type: number
                  example: 420000000
                tenor_months:
                  type: integer
                  example: 36
                monthly_installment:
                  type: number
                  example: 14850000
                analyst_notes:
                  type: string
                  example: Layak disetujui sebesar Rp 420.000.000 sesuai kapasitas RPC 42%.
            attachment_categories:
              type: array
              items:
                type: object
                properties:
                  category:
                    type: string
                    enum:
                      - "Identitas: KTP/KK"
                      - "Agunan Sertifikat: SHM/SHGB"
                      - "Hasil SLIK"
                      - "Memo Pembiayaan"
                  items:
                    type: array
                    items:
                      type: object
                      properties:
                        doc_id:
                          type: string
                          example: DOC-01
                        label:
                          type: string
                          example: KTP Pemohon (Direktur)
                        file_name:
                          type: string
                          example: KTP_Pemohon_Bambang_S.jpg
                        file_type:
                          type: string
                          enum: [IMAGE, PDF]
                        verified:
                          type: boolean
                          example: true
            reject_reason:
              type: string
              nullable: true
            expired_note:
              type: string
              nullable: true
              example: Waktu tunggu habis, layar Teller dibuka untuk input ulang.

    TransactionTypeConfig:
      type: object
      properties:
        tx_code:
          type: string
          example: APPROVAL_MEMORANDUM
        tx_name:
          type: string
          example: Approval Memorandum Komite Kredit
        category:
          type: string
          enum: [TABUNGAN, DEPOSITO, VOID, BACKDATE, KREDIT]
        source_system:
          type: string
          enum: [CBS, TOP_OPERATOR]
        sla_policy:
          type: string
          enum: [STRICT_EXPIRY, ESCALATE_AND_PERSIST]
        min_amount_threshold:
          type: number
          example: 100000000
        require_fingerprint:
          type: boolean
          example: true
        sla_value:
          type: integer
          example: 4
        sla_unit:
          type: string
          enum: [MINUTES, HOURS]
          example: HOURS
        sla_minutes:
          type: integer
          example: 240
        is_active:
          type: boolean
          example: true

    OutboxEventItem:
      type: object
      properties:
        id:
          type: string
          example: OBX-5004
        request_id:
          type: string
          example: TRX-9071
        source_system:
          type: string
          enum: [CBS, TOP_OPERATOR]
        endpoint:
          type: string
          example: POST /cbs/callback/otorisasi
        payload_summary:
          type: string
          example: "flg_otorisasi=1 • APPROVED • Budi Santoso"
        status:
          type: string
          enum: [PENDING, RETRYING, SENT, NEEDS_REVIEW]
          example: NEEDS_REVIEW
        attempts:
          type: integer
          example: 3
        max_attempts:
          type: integer
          example: 3
        http_code:
          type: string
          example: 503 Service Unavailable
        last_error:
          type: string
          nullable: true
          example: "Batas retry 3x terlampaui: Host CBS JKT-PST menolak koneksi socket."
        updated_at:
          type: string
          format: date-time

paths:
  # ==========================================================================
  # MODUL 1: AUTENTIKASI & KEAMANAN AKUN
  # ==========================================================================
  /auth/bind-company:
    post:
      tags: [Modul 1 - Autentikasi & Keamanan Akun]
      summary: Aktivasi Perangkat dengan Company ID
      description: Memvalidasi `Company ID` (case-insensitive) saat pertama kali aplikasi dibuka dan mengikat perangkat ke tenant institusi mitra.
      parameters:
        - $ref: "#/components/parameters/DeviceIdHeader"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [company_id]
              properties:
                company_id:
                  type: string
                  example: BPR-PRIMA
      responses:
        "200":
          description: Perangkat berhasil diikat ke institusi mitra
          content:
            application/json:
              schema:
                allOf:
                  - $ref: "#/components/schemas/StandardSuccessEnvelope"
                  - type: object
                    properties:
                      data:
                        type: object
                        properties:
                          tenant_id:
                            type: string
                            example: t1
                          company_id:
                            type: string
                            example: BPR-PRIMA
                          name:
                            type: string
                            example: PT BPR Prima Utama Sejahtera
                          short_name:
                            type: string
                            example: BPR Prima Utama
        "404":
          description: Company ID tidak ditemukan
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/StandardErrorEnvelope"

  /auth/login:
    post:
      tags: [Modul 1 - Autentikasi & Keamanan Akun]
      summary: Login NIP/Username & Password (Proteksi Brute-Force 5x)
      description: |
        Autentikasi pejabat atau administrator.
        - Jika gagal login **5 kali berturut-turut**, akun dan perangkat otomatis dikunci (`ACCOUNT_LOCKED_BRUTE_FORCE`).
        - Jika `requires_pin_setup = true` (user baru atau pasca Reset PIN Admin), klien wajib mengarahkan user ke `/auth/pin/setup` sebelum masuk Beranda.
      parameters:
        - $ref: "#/components/parameters/DeviceIdHeader"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [company_id, username, password, device_id]
              properties:
                company_id:
                  type: string
                  example: BPR-PRIMA
                username:
                  type: string
                  description: NIP atau Username pejabat
                  example: budi
                password:
                  type: string
                  format: password
                  example: budi123
                device_id:
                  type: string
                  example: dev-android-99481a7c2f
                device_model:
                  type: string
                  example: Samsung Galaxy S24
      responses:
        "200":
          description: Login berhasil
          content:
            application/json:
              schema:
                allOf:
                  - $ref: "#/components/schemas/StandardSuccessEnvelope"
                  - type: object
                    properties:
                      data:
                        type: object
                        properties:
                          access_token:
                            type: string
                          refresh_token:
                            type: string
                          expires_in:
                            type: integer
                            example: 3600
                          requires_2fa:
                            type: boolean
                            example: false
                          requires_pin_setup:
                            type: boolean
                            example: false
                          user:
                            $ref: "#/components/schemas/UserProfile"
        "401":
          description: NIP/Username atau password salah (mengembalikan sisa percobaan sebelum terkunci)
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/StandardErrorEnvelope"
        "403":
          description: Akun & Perangkat terkunci akibat 5x gagal login (`ACCOUNT_LOCKED_BRUTE_FORCE`)
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/StandardErrorEnvelope"

  /auth/otp/verify:
    post:
      tags: [Modul 1 - Autentikasi & Keamanan Akun]
      summary: Verifikasi Kode OTP 6-Digit (2FA)
      parameters:
        - $ref: "#/components/parameters/DeviceIdHeader"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [otp_session_token, otp_code]
              properties:
                otp_session_token:
                  type: string
                otp_code:
                  type: string
                  minLength: 6
                  maxLength: 6
                  example: "123456"
      responses:
        "200":
          description: OTP valid, sesi terautentikasi
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/StandardSuccessEnvelope"
        "400":
          description: Kode OTP salah atau sesi OTP terkunci sementara

  /auth/otp/resend:
    post:
      tags: [Modul 1 - Autentikasi & Keamanan Akun]
      summary: Kirim Ulang Kode OTP 6-Digit
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [otp_session_token]
              properties:
                otp_session_token:
                  type: string
      responses:
        "200":
          description: OTP baru terkirim

  /auth/pin/setup:
    post:
      tags: [Modul 1 - Autentikasi & Keamanan Akun]
      summary: Buat & Konfirmasi Security PIN Transaksi 6-Digit Baru
      description: Wajib dipanggil saat `requires_pin_setup = true` (pengguna baru atau pasca Reset PIN Admin) sebelum mengakses Beranda.
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/DeviceIdHeader"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [new_pin, confirm_pin]
              properties:
                new_pin:
                  type: string
                  pattern: "^\\d{6}$"
                  example: "123456"
                confirm_pin:
                  type: string
                  pattern: "^\\d{6}$"
                  example: "123456"
      responses:
        "200":
          description: Security PIN 6-Digit tersimpan (Argon2id) dan `requires_pin_setup` diubah menjadi `false`
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/StandardSuccessEnvelope"
        "400":
          description: Format PIN bukan 6 digit angka atau konfirmasi PIN tidak cocok

  /auth/switch-tenant:
    post:
      tags: [Modul 1 - Autentikasi & Keamanan Akun]
      summary: Pindah Entitas Bank Mitra (User Federation Direksi/Holding)
      security:
        - BearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [target_company_id]
              properties:
                target_company_id:
                  type: string
                  example: BPR-NUSANTARA
      responses:
        "200":
          description: Token sesi diperbarui ke tenant tujuan tanpa login ulang
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/StandardSuccessEnvelope"

  /auth/logout:
    post:
      tags: [Modul 1 - Autentikasi & Keamanan Akun]
      summary: Keluar Sesi 2 Tingkat (Sesi Saja atau Lepas Company ID)
      security:
        - BearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                unbind_device:
                  type: boolean
                  default: false
                  description: Jika `true`, ikatan `Company ID` pada perangkat juga dilepas.
      responses:
        "200":
          description: Berhasil logout

  # ==========================================================================
  # MODUL 2: BERANDA & ANTREAN OTORISASI
  # ==========================================================================
  /dashboard/summary:
    get:
      tags: [Modul 2 - Beranda & Antrean Otorisasi]
      summary: Ringkasan Statistik Harian & Status Cut-Off EOD
      security:
        - BearerAuth: []
      responses:
        "200":
          description: Data beranda pejabat
          content:
            application/json:
              schema:
                allOf:
                  - $ref: "#/components/schemas/StandardSuccessEnvelope"
                  - type: object
                    properties:
                      data:
                        type: object
                        properties:
                          pending_count:
                            type: integer
                            example: 4
                          approved_count:
                            type: integer
                            example: 12
                          rejected_count:
                            type: integer
                            example: 1
                          expired_count:
                            type: integer
                            example: 1
                          eod_alert_active:
                            type: boolean
                            example: true
                          unclosed_branches_count:
                            type: integer
                            example: 2

  /authorization/requests:
    get:
      tags: [Modul 2 - Beranda & Antrean Otorisasi]
      summary: Daftar Antrean & Riwayat Otorisasi (CBS vs TOP Operator)
      security:
        - BearerAuth: []
      parameters:
        - name: status
          in: query
          schema:
            type: string
            enum: [ACTIVE, PENDING, AWAITING_SECOND_APPROVER, EXPIRED, APPROVED, REJECTED, WEB_PROCESSED, HISTORY]
            default: ACTIVE
        - name: source
          in: query
          schema:
            type: string
            enum: [ALL, CBS, TOP_OPERATOR]
            default: ALL
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: limit
          in: query
          schema:
            type: integer
            default: 20
      responses:
        "200":
          description: Daftar tiket transaksi sesuai hak cabang & saklar sistem sumber aktif
          content:
            application/json:
              schema:
                allOf:
                  - $ref: "#/components/schemas/StandardSuccessEnvelope"
                  - type: object
                    properties:
                      data:
                        type: array
                        items:
                          $ref: "#/components/schemas/AuthorizationRequestSummary"

  /authorization/requests/{id}:
    get:
      tags: [Modul 2 - Beranda & Antrean Otorisasi]
      summary: Rincian Permintaan Otorisasi & 4 Kategori Lampiran
      description: |
        Mengembalikan detail lengkap tiket termasuk kebijakan SLA (`STRICT_EXPIRY` vs `ESCALATE_AND_PERSIST`),
        status sinkronisasi Backoffice Web (`read_only`), validasi Anti Self-Approval, riwayat Dual Auth / Staging, serta 4 kategori lampiran.
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/RequestIdPath"
      responses:
        "200":
          description: Detail lengkap tiket otorisasi
          content:
            application/json:
              schema:
                allOf:
                  - $ref: "#/components/schemas/StandardSuccessEnvelope"
                  - type: object
                    properties:
                      data:
                        $ref: "#/components/schemas/AuthorizationRequestDetail"
        "404":
          description: Tiket tidak ditemukan

  /authorization/requests/{id}/attachments/{doc_id}:
    get:
      tags: [Modul 2 - Beranda & Antrean Otorisasi]
      summary: Dapatkan Pre-Signed URL Pratinjau Lampiran Dokumen
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/RequestIdPath"
        - name: doc_id
          in: path
          required: true
          schema:
            type: string
            example: DOC-01
      responses:
        "200":
          description: URL sementara (berlaku 5 menit) untuk membuka dokumen terenkripsi
          content:
            application/json:
              schema:
                allOf:
                  - $ref: "#/components/schemas/StandardSuccessEnvelope"
                  - type: object
                    properties:
                      data:
                        type: object
                        properties:
                          presigned_url:
                            type: string
                            format: uri
                          expires_in_seconds:
                            type: integer
                            example: 300

  # ==========================================================================
  # MODUL 3: EKSEKUSI PERSETUJUAN & PENOLAKAN (FLOW 4.2 & 4.3)
  # ==========================================================================
  /authorization/requests/{id}/approve:
    post:
      tags: [Modul 3 - Eksekusi Persetujuan & Penolakan]
      summary: Setujui Permintaan Otorisasi (Flow 4.2 — Dual Auth, Staging & Final)
      description: |
        Mengeksekusi persetujuan menggunakan **Fingerprint** atau fallback **Security PIN 6-Digit**:
        - **Tanpa Auto-Reject Limit**: Jika nominal melebihi plafon stage user atau belum mencapai `target_final_level`, transaksi diteruskan ke level berikutnya (`STAGE_ADVANCED`: L4 -> L5 -> L6).
        - **Dual Authorization (Four-Eyes)**: Jika membutuhkan 2 pejabat dan baru disetujui 1 pejabat, status berubah menjadi `AWAITING_SECOND_APPROVER` (*Menunggu Approver ke-2*).
        - **Stage Final**: Mengubah status menjadi `APPROVED (flg=1)` dan menulis event ke Outbox.
        - **Proteksi Brute-Force PIN**: Jika `auth_method = SECURITY_PIN` dan salah 3x berturut-turut, sesi/akun langsung dikunci (`ACCOUNT_LOCKED_BRUTE_FORCE`) dan transaksi dihentikan.
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/RequestIdPath"
        - $ref: "#/components/parameters/DeviceIdHeader"
        - $ref: "#/components/parameters/IdempotencyKeyHeader"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [auth_method, device_id]
              properties:
                auth_method:
                  type: string
                  enum: [FINGERPRINT, SECURITY_PIN]
                  example: FINGERPRINT
                pin:
                  type: string
                  nullable: true
                  pattern: "^\\d{6}$"
                  description: Wajib diisi 6 digit jika `auth_method = SECURITY_PIN`.
                  example: "123456"
                biometric_attestation:
                  type: string
                  nullable: true
                  description: Tanda tangan Hardware TEE Fingerprint jika `auth_method = FINGERPRINT`.
                  example: tee-fingerprint-signature-88219a
                device_id:
                  type: string
                  example: dev-android-99481a7c2f
      responses:
        "200":
          description: Persetujuan diproses (Awaiting 2nd Approver, Stage Advanced, atau Approved Final)
          content:
            application/json:
              schema:
                allOf:
                  - $ref: "#/components/schemas/StandardSuccessEnvelope"
                  - type: object
                    properties:
                      data:
                        type: object
                        properties:
                          id:
                            type: string
                            example: TRX-9082
                          outcome:
                            type: string
                            enum: [AWAITING_SECOND_APPROVER, STAGE_ADVANCED, APPROVED_FINAL]
                            example: STAGE_ADVANCED
                          status:
                            type: string
                            example: PENDING
                          flg_otorisasi:
                            type: integer
                            nullable: true
                            example: 1
                          next_required_level:
                            type: integer
                            nullable: true
                            example: 5
        "403":
          description: Ditolak karena Self-Approval (`SELF_APPROVAL_FORBIDDEN`) atau akun terkunci 3x salah PIN (`ACCOUNT_LOCKED_BRUTE_FORCE`)
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/StandardErrorEnvelope"
        "409":
          description: Tiket CBS sudah expired (`TICKET_EXPIRED_STRICT_CBS`) atau sudah diproses di Web (`ALREADY_PROCESSED_VIA_WEB`)
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/StandardErrorEnvelope"

  /authorization/requests/{id}/reject:
    post:
      tags: [Modul 3 - Eksekusi Persetujuan & Penolakan]
      summary: Tolak Permintaan Otorisasi (Flow 4.3 — PIN-Only & Stop Staging)
      description: |
        Menolak transaksi dengan ketentuan Flow 4.3:
        - Kolom `reject_reason` wajib diisi **minimal 10 karakter**.
        - Konfirmasi akhir **hanya menerima `SECURITY_PIN` 6-Digit** (tidak menerima Fingerprint).
        - Jika PIN benar, status menjadi `REJECTED (flg=2)` dan seluruh sisa jenjang dihentikan (`staging_stopped = true`).
        - Jika salah input PIN 3x berturut-turut, sesi/akun langsung dikunci (`ACCOUNT_LOCKED_BRUTE_FORCE`).
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/RequestIdPath"
        - $ref: "#/components/parameters/DeviceIdHeader"
        - $ref: "#/components/parameters/IdempotencyKeyHeader"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [reject_reason, auth_method, pin, device_id]
              properties:
                reject_reason:
                  type: string
                  minLength: 10
                  example: Dokumen foto agunan SHM kurang jelas dan rasio hutang melebihi ketentuan.
                auth_method:
                  type: string
                  enum: [SECURITY_PIN]
                  example: SECURITY_PIN
                pin:
                  type: string
                  pattern: "^\\d{6}$"
                  example: "123456"
                device_id:
                  type: string
                  example: dev-android-99481a7c2f
      responses:
        "200":
          description: Transaksi ditolak (`REJECTED flg=2`) dan sisa jenjang dihentikan
          content:
            application/json:
              schema:
                allOf:
                  - $ref: "#/components/schemas/StandardSuccessEnvelope"
                  - type: object
                    properties:
                      data:
                        type: object
                        properties:
                          id:
                            type: string
                            example: TRX-9081
                          status:
                            type: string
                            example: REJECTED
                          flg_otorisasi:
                            type: integer
                            example: 2
                          staging_stopped:
                            type: boolean
                            example: true
        "400":
          description: Alasan penolakan kurang dari 10 karakter
        "403":
          description: Pelanggaran Self-Approval atau 3x salah PIN (`ACCOUNT_LOCKED_BRUTE_FORCE`)

  # ==========================================================================
  # MODUL 4: MONITORING EKSEKUTIF & INTEGRASI
  # ==========================================================================
  /monitoring/overview:
    get:
      tags: [Modul 4 - Monitoring Eksekutif & Integrasi]
      summary: Monitoring Eksekutif Produk Sertifikat vs UMI & Hierarki Cabang (Sub-Bab 6.5)
      description: |
        Menyajikan 4 kartu monitoring dinamis berdasarkan filter produk dan hierarki jabatan user:
        - **L4 (Supervisor)**: Terkunci pada 1 cabang sendiri.
        - **L5 (Pincab)**: Melihat 1 cabang penuh.
        - **L6 (Direksi)**: Mendukung `branch_id=ALL` (Konsolidasi Semua Cabang) serta *drill-down* per cabang.
        - **Ambang SLA Pipeline**: Produk Sertifikat menggunakan satuan **Hari**, sedangkan Produk UMI menggunakan satuan **Jam**.
      security:
        - BearerAuth: []
      parameters:
        - name: product_category
          in: query
          schema:
            type: string
            enum: [ALL, SERTIFIKAT, UMI]
            default: ALL
        - name: branch_id
          in: query
          schema:
            type: string
            default: ALL
            example: ALL
      responses:
        "200":
          description: Data monitoring dinamis sesuai filter dan level jabatan
          content:
            application/json:
              schema:
                allOf:
                  - $ref: "#/components/schemas/StandardSuccessEnvelope"
                  - type: object
                    properties:
                      data:
                        type: object
                        properties:
                          eod_cbs_status:
                            type: object
                            properties:
                              visible:
                                type: boolean
                              cutoff_time:
                                type: string
                                example: 16.00 WIB
                              has_red_alert:
                                type: boolean
                              branches:
                                type: array
                                items:
                                  type: object
                                  properties:
                                    branch_id:
                                      type: string
                                    branch_name:
                                      type: string
                                    status:
                                      type: string
                                      enum: [CLOSED, IN_PROGRESS, ALERT_RED]
                                    pending_trx_count:
                                      type: integer
                          ao_kpi:
                            type: object
                            properties:
                              visible:
                                type: boolean
                              active_ao_count:
                                type: integer
                              achieved_amount:
                                type: number
                              target_amount:
                                type: number
                              achievement_pct:
                                type: number
                          credit_sla_pipeline:
                            type: object
                            properties:
                              visible:
                                type: boolean
                              total_active:
                                type: integer
                              total_overdue:
                                type: integer
                              stages:
                                type: array
                                items:
                                  type: object
                                  properties:
                                    stage:
                                      type: string
                                      enum:
                                        - Surveyor
                                        - Kredit Analis Memorandum
                                        - Checking Data
                                        - Approval Memorandum
                                    active_count:
                                      type: integer
                                    overdue_count:
                                      type: integer
                                    sla_threshold:
                                      type: string
                          collectibility_pastdue:
                            type: object
                            properties:
                              visible:
                                type: boolean
                              npl_ratio:
                                type: number
                              dpd_1_30:
                                type: object
                                properties:
                                  debtors:
                                    type: integer
                                  amount:
                                    type: number
                              dpd_31_90:
                                type: object
                                properties:
                                  debtors:
                                    type: integer
                                  amount:
                                    type: number
                              dpd_over_90_npl:
                                type: object
                                properties:
                                  debtors:
                                    type: integer
                                  amount:
                                    type: number

  /cbs/sync:
    post:
      tags: [Modul 4 - Monitoring Eksekutif & Integrasi]
      summary: Tarik Data Manual dari CBS (`flg_otorisasi = 0`)
      security:
        - BearerAuth: []
      responses:
        "200":
          description: Sinkronisasi instan dari database CBS cabang selesai

  /sla/evaluate:
    post:
      tags: [Modul 4 - Monitoring Eksekutif & Integrasi]
      summary: Evaluasi SLA Antrean (STRICT_EXPIRY vs ESCALATE_AND_PERSIST)
      security:
        - BearerAuth: []
      responses:
        "200":
          description: Evaluasi SLA dijalankan

  /integrations/requests/ingest:
    post:
      tags: [Modul 4 - Monitoring Eksekutif & Integrasi]
      summary: "[M2M] Ingest Pengajuan Otorisasi Baru dari CBS / TOP Operator"
      security:
        - HmacSignatureAuth: []
      parameters:
        - $ref: "#/components/parameters/TimestampHeader"
        - $ref: "#/components/parameters/IdempotencyKeyHeader"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - external_ref_id
                - source_system
                - transaction_code
                - branch_code
                - maker_nip
                - maker_name
                - customer_name
                - account_number
                - amount
              properties:
                external_ref_id:
                  type: string
                  example: CBS-BR01-20261130-00412
                source_system:
                  type: string
                  enum: [CBS, TOP_OPERATOR]
                transaction_code:
                  type: string
                  example: TRANSAKSI_TAB
                branch_code:
                  type: string
                  example: JKT-PST
                maker_nip:
                  type: string
                  example: "19970311"
                maker_name:
                  type: string
                  example: Dian Permata (Teller 02)
                customer_name:
                  type: string
                  example: PT Nusantara Digital Sejahtera
                account_number:
                  type: string
                  example: 101-004-882910
                amount:
                  type: number
                  example: 35000000
                description:
                  type: string
      responses:
        "201":
          description: Tiket otorisasi dibuat dan push notification dikirim

  /integrations/top-operator/web-decision-sync:
    post:
      tags: [Modul 4 - Monitoring Eksekutif & Integrasi]
      summary: "[M2M] Sinkronisasi Dua Kanal (Keputusan dari Backoffice Web TOP Operator)"
      description: Memberi tahu SaaS Gateway bahwa pejabat telah menyetujui atau menolak tiket melalui Backoffice Web sehingga tiket di mobile berubah menjadi *read-only*.
      security:
        - HmacSignatureAuth: []
      parameters:
        - $ref: "#/components/parameters/TimestampHeader"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [request_id, decision, approver_nip, approver_name]
              properties:
                request_id:
                  type: string
                  example: TRX-9083
                decision:
                  type: string
                  enum: [APPROVED, REJECTED]
                  example: APPROVED
                approver_nip:
                  type: string
                  example: "19820817"
                approver_name:
                  type: string
                  example: Siti Rahmawati (Pincab)
                reject_reason:
                  type: string
                  nullable: true
      responses:
        "200":
          description: Status tiket di mobile diubah menjadi *read-only* (`WEB_PROCESSED`)

  /integrations/callback/ack:
    post:
      tags: [Modul 4 - Monitoring Eksekutif & Integrasi]
      summary: "[M2M] Outbox Worker Write-Back Status ke Sistem Sumber"
      security:
        - HmacSignatureAuth: []
      parameters:
        - $ref: "#/components/parameters/TimestampHeader"
        - $ref: "#/components/parameters/IdempotencyKeyHeader"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [request_id, flg_otorisasi, approver_nip]
              properties:
                request_id:
                  type: string
                  example: TRX-9081
                flg_otorisasi:
                  type: integer
                  enum: [1, 2, 3]
                  description: "1 = Approved, 2 = Rejected, 3 = Expired (CBS Strict Expiry)"
                approver_nip:
                  type: string
                  example: "19900412"
                reject_reason:
                  type: string
                  nullable: true
      responses:
        "200":
          description: Callback diterima oleh sistem sumber

  # ==========================================================================
  # MODUL 5: KONSOL ADMINISTRATOR & OUTBOX
  # ==========================================================================
  /admin/source-systems:
    put:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Atur Saklar Sistem Sumber (CBS & TOP Operator)
      description: Administrator tidak dapat mematikan kedua saklar sekaligus; minimal 1 sistem sumber wajib aktif (`is_cbs_enabled` atau `is_top_operator_enabled`).
      security:
        - BearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [is_cbs_enabled, is_top_operator_enabled]
              properties:
                is_cbs_enabled:
                  type: boolean
                  example: true
                is_top_operator_enabled:
                  type: boolean
                  example: true
      responses:
        "200":
          description: Konfigurasi saklar sumber diperbarui
        "400":
          description: Ditolak karena kedua saklar dimatikan bersamaan

  /admin/transaction-types:
    get:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Ambil Katalog 21 Jenis Transaksi & Kebijakan SLA
      security:
        - BearerAuth: []
      responses:
        "200":
          description: Daftar 21 jenis transaksi tenant
          content:
            application/json:
              schema:
                allOf:
                  - $ref: "#/components/schemas/StandardSuccessEnvelope"
                  - type: object
                    properties:
                      data:
                        type: array
                        items:
                          $ref: "#/components/schemas/TransactionTypeConfig"

  /admin/transaction-types/{code}:
    put:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Perbarui Konfigurasi Jenis Transaksi & Batas SLA (Menit/Jam)
      security:
        - BearerAuth: []
      parameters:
        - name: code
          in: path
          required: true
          schema:
            type: string
            example: APPROVAL_MEMORANDUM
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [is_active, min_amount_threshold, require_fingerprint, sla_value, sla_unit]
              properties:
                is_active:
                  type: boolean
                  example: true
                min_amount_threshold:
                  type: number
                  example: 100000000
                require_fingerprint:
                  type: boolean
                  example: true
                sla_value:
                  type: integer
                  minimum: 1
                  example: 4
                sla_unit:
                  type: string
                  enum: [MINUTES, HOURS]
                  example: HOURS
      responses:
        "200":
          description: Parameter jenis transaksi diperbarui dan dicatat di Audit Trail

  /admin/users:
    get:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Daftar Direktori Pejabat & Status Keamanan Akun
      security:
        - BearerAuth: []
      responses:
        "200":
          description: Daftar pengguna dalam tenant aktif
    post:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Tambah Pejabat Baru (Otomatis `requires_pin_setup = true`)
      security:
        - BearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [nip, username, full_name, role_code, hierarchy_level, branch_ids]
              properties:
                nip:
                  type: string
                  example: "19960115"
                username:
                  type: string
                  example: andi.pratama
                full_name:
                  type: string
                  example: Andi Pratama, S.E.
                role_code:
                  type: string
                  enum: [SUPERVISOR, PINCAB, DIREKSI, ADMIN]
                hierarchy_level:
                  type: integer
                  example: 4
                limit_per_tx:
                  type: number
                  example: 50000000
                branch_ids:
                  type: array
                  items:
                    type: string
                  example: ["c1"]
      responses:
        "201":
          description: Pejabat baru berhasil ditambahkan

  /admin/users/{id}/reset-pin:
    post:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Reset Security PIN Pejabat (`requires_pin_setup = true`)
      security:
        - BearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
            example: u2
      responses:
        "200":
          description: PIN lama dihapus dan `requires_pin_setup` disetel ke `true`

  /admin/users/{id}/unlock-device:
    post:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Buka Kunci Akun & Perangkat (`Unlock`)
      description: Memulihkan akses login dan perangkat bagi pejabat berstatus `LOCKED` (akibat 5x salah password atau 3x salah Security PIN 6-Digit).
      security:
        - BearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
            example: u5
      responses:
        "200":
          description: Akun dan perangkat berhasil dibuka kembali (`ACTIVE`)

  /admin/outbox:
    get:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Pantau Log Pengiriman Callback Outbox (`SENT`, `RETRYING`, `NEEDS_REVIEW`)
      security:
        - BearerAuth: []
      parameters:
        - name: status
          in: query
          schema:
            type: string
            enum: [ALL, SENT, RETRYING, NEEDS_REVIEW]
            default: ALL
      responses:
        "200":
          description: Daftar log pengiriman callback outbox
          content:
            application/json:
              schema:
                allOf:
                  - $ref: "#/components/schemas/StandardSuccessEnvelope"
                  - type: object
                    properties:
                      data:
                        type: array
                        items:
                          $ref: "#/components/schemas/OutboxEventItem"

  /admin/outbox/{id}/retrigger:
    post:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Kirim Ulang Manual Callback Outbox (`NEEDS_REVIEW`)
      security:
        - BearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
            example: OBX-5004
        - $ref: "#/components/parameters/IdempotencyKeyHeader"
      responses:
        "200":
          description: Callback berhasil dikirim ulang secara manual (`SENT`)

  /admin/limit-tiers:
    get:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Ambil Matriks Plafon & Kebijakan Dual Authorization
      security:
        - BearerAuth: []
      responses:
        "200":
          description: Daftar tier limit kewenangan L4-L6
    post:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Tambah / Perbarui Tier Matriks Limit
      security:
        - BearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [role_code, hierarchy_level, source_system, max_amount_per_tx, require_dual_auth]
              properties:
                role_code:
                  type: string
                  enum: [SUPERVISOR, PINCAB, DIREKSI]
                hierarchy_level:
                  type: integer
                source_system:
                  type: string
                  enum: [CBS, TOP_OPERATOR, ALL]
                max_amount_per_tx:
                  type: number
                require_dual_auth:
                  type: boolean
      responses:
        "201":
          description: Matriks limit tersimpan

  /admin/delegations:
    get:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Daftar Pelimpahan Wewenang Sementara
      security:
        - BearerAuth: []
      responses:
        "200":
          description: Daftar delegasi aktif & historis
    post:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Buat Pelimpahan Wewenang Sementara
      security:
        - BearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [from_user_id, to_user_id, start_date, end_date, reason]
              properties:
                from_user_id:
                  type: string
                to_user_id:
                  type: string
                start_date:
                  type: string
                  format: date
                end_date:
                  type: string
                  format: date
                reason:
                  type: string
      responses:
        "201":
          description: Delegasi wewenang diaktifkan

  /admin/emergency-override:
    post:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Terbitkan Kode Emergency Override Sekali Pakai
      security:
        - BearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [branch_id, reason]
              properties:
                branch_id:
                  type: string
                  example: c1
                reason:
                  type: string
                  example: Gangguan jaringan serat optik cabang Sudirman
      responses:
        "201":
          description: Kode override darurat diterbitkan

  /admin/audit-logs:
    get:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Ambil Log Audit Permanen (Immutable Append-Only)
      security:
        - BearerAuth: []
      parameters:
        - name: action_type
          in: query
          schema:
            type: string
            enum:
              - ALL
              - APPROVE
              - REJECT
              - ESCALATE
              - ACCOUNT_LOCKED
              - UNLOCK_ACCOUNT
              - RESET_PIN
              - OUTBOX_RETRIGGER
              - CONFIG_UPDATE
              - EMERGENCY_OVERRIDE
            default: ALL
      responses:
        "200":
          description: Daftar jejak audit sistem

  /admin/audit-logs/export:
    get:
      tags: [Modul 5 - Konsol Administrator & Outbox]
      summary: Ekspor Laporan Audit Trail ke Format CSV
      security:
        - BearerAuth: []
      responses:
        "200":
          description: Unduhan berkas CSV laporan audit
          content:
            text/csv:
              schema:
                type: string

  # ==========================================================================
  # PROFIL & RESILIENCE
  # ==========================================================================
  /profile/preferences:
    patch:
      tags: [Profil & Sistem]
      summary: Simpan Preferensi Keamanan (2FA, Fingerprint) & Nada Notifikasi
      security:
        - BearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                is_2fa_enabled:
                  type: boolean
                is_fingerprint_enabled:
                  type: boolean
                  description: Standarisasi biometrik khusus Sidik Jari (fallback Security PIN 6-Digit).
                ringtone:
                  type: string
                  enum: [Chime, Bell, Marimba, Pop, Alert]
                onesignal_player_id:
                  type: string
      responses:
        "200":
          description: Pengaturan profil tersimpan

  /health:
    get:
      tags: [Profil & Sistem]
      summary: Pengecekan Kesehatan Koneksi Gateway (Timeout 1,5 Detik Mode Luring)
      responses:
        "200":
          description: Gateway sehat dan online
```