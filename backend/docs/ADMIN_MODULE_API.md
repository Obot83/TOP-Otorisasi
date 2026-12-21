# Modul Admin — Penjelasan & Dokumentasi API

Modul Admin (Konsol Administrator) adalah modul backoffice untuk mengatur konfigurasi
tenant (BPR), pengelolaan user/pejabat, serta pengawasan jejak audit. Modul ini hanya
bisa diakses oleh user dengan role `ADMIN`.

Implementasi backend: `backend/internal/handlers/admin_handler.go`
Routing: `backend/cmd/server/main.go` (group `/api/v1/admin`)
Frontend: `frontend/src/components/AdminView.jsx`

## 1. Ruang Lingkup Fungsional

Konsol Admin di frontend saat ini memiliki 3 tab:

| Tab | Fungsi |
|---|---|
| **Sumber** | Aktif/nonaktifkan sistem sumber data (CBS & TOP Operator) untuk tenant. |
| **Manajemen User** | Lihat daftar pejabat/user, tambah user baru (ditarik dari CBS/TOP Operator), edit, reset PIN, unlock device. |
| **Audit** | Lihat jejak audit (audit trail) seluruh aksi admin & transaksi otorisasi. |

Selain itu backend juga menyediakan endpoint untuk jenis transaksi (modul), outbox
(retry callback ke sistem sumber), matriks limit wewenang, delegasi wewenang, dan
emergency override — endpoint ini masih aktif di backend walau tab-nya sudah
disembunyikan dari UI Konsol Admin (lihat [§5](#5-catatan-endpoint-yang-tidak-tampil-di-ui)).

## 2. Autentikasi & Otorisasi

Semua endpoint di bawah `/api/v1/admin/*` mewajibkan:

1. **Header** `Authorization: Bearer <JWT>` — divalidasi oleh middleware `AuthRequired`.
2. **Role `ADMIN`** — divalidasi oleh middleware `RequireAdmin`. Selain `ADMIN`
   (misalnya `SUPERVISOR`, `PINCAB`, `DIREKSI`) akan ditolak dengan `403 FORBIDDEN`.

Setiap aksi yang mengubah data penting (update sumber data, user, PIN reset, unlock,
limit, delegasi, emergency override) otomatis ditulis ke tabel `audit_logs` melalui
helper `audit.Log(...)`, berisi aktor (NIP, nama, role), IP, device ID, dan detail aksi.

## 3. Format Respons

### Sukses
```json
{
  "success": true,
  "code": "OK",
  "message": "Pesan opsional (hanya pada endpoint tertentu)",
  "data": { ... }
}
```
`POST` yang membuat data baru mengembalikan HTTP `201 Created` dengan `code: "CREATED"`.

### Gagal
```json
{
  "success": false,
  "code": "VALIDATION_ERROR | RESOURCE_NOT_FOUND | DUPLICATE_USER | INTERNAL_ERROR | FORBIDDEN | ...",
  "message": "Penjelasan error dalam Bahasa Indonesia"
}
```

---

## 4. Daftar Endpoint

### 4.1 Sistem Sumber (CBS / TOP Operator)

#### `PUT /api/v1/admin/source-systems`
Mengaktifkan/menonaktifkan sistem sumber data untuk tenant yang login. Minimal satu
sistem harus tetap aktif.

**Request body**
```json
{ "is_cbs_enabled": true, "is_top_operator_enabled": true }
```
**Response `200`**
```json
{ "success": true, "code": "OK", "data": { "is_cbs_enabled": true, "is_top_operator_enabled": true } }
```
**Error**: `400 VALIDATION_ERROR` jika keduanya di-set `false`.

---

### 4.2 Jenis Transaksi / "Modul" *(endpoint aktif, tab UI sudah dihapus)*

#### `GET /api/v1/admin/transaction-types`
List seluruh jenis transaksi (tx_code) milik tenant beserta kategori, sistem sumber,
kebijakan SLA, threshold nominal, dan status aktif.

**Response `200` (ringkas)**
```json
{
  "data": {
    "total": 12,
    "transaction_types": [
      {
        "id": "uuid", "tx_code": "TRF-RTGS", "tx_name": "Transfer RTGS",
        "category": "TRANSAKSI_TAB", "source_system": "CBS", "sla_policy": "STRICT_EXPIRY",
        "min_amount_threshold": 100000000, "require_fingerprint": true,
        "sla_value": 15, "sla_unit": "MINUTES", "sla_minutes": 15, "is_active": true
      }
    ]
  }
}
```

#### `PUT /api/v1/admin/transaction-types/:code`
Update konfigurasi satu jenis transaksi (`:code` = `tx_code`).

**Request body**
```json
{
  "is_active": true,
  "min_amount_threshold": 100000000,
  "require_fingerprint": true,
  "sla_value": 15,
  "sla_unit": "MINUTES"
}
```
`sla_unit` hanya menerima `MINUTES` atau `HOURS` (default `MINUTES` jika tidak valid).

---

### 4.3 Cabang

#### `GET /api/v1/admin/branches`
List cabang aktif milik tenant. Dipakai untuk opsi checkbox cabang saat tambah/edit user.

**Response**
```json
{ "data": { "branches": [ { "id": "uuid", "code": "JKT-PST", "name": "KC Jakarta Pusat", "region": "Jabodetabek" } ] } }
```

---

### 4.4 Manajemen User (tab **"Manajemen User"**)

#### `GET /api/v1/admin/users`
List seluruh pejabat/user tenant beserta status akun.

**Response (ringkas per item)**
```json
{
  "id": "uuid", "nip": "19781105", "username": "direksi", "full_name": "Drs. Bambang Sutrisno",
  "email": "", "role": "DIREKSI", "level": 6,
  "limit_per_tx": 0, "limit_daily": 0, "branch_ids": ["uuid1", "uuid2"],
  "requires_pin_setup": false, "is_locked": false, "lock_reason": "",
  "failed_login_attempts": 0, "pin_failed_attempts": 0,
  "is_2fa_enabled": false, "is_fingerprint_enabled": true, "is_active": true
}
```

#### `GET /api/v1/admin/external-employees?source_system=CBS|TOP_OPERATOR`
**Baru.** Mengambil daftar kandidat pegawai dari sistem sumber (CBS atau TOP Operator)
yang **belum** terdaftar sebagai user (dicocokkan berdasarkan NIP). Dipakai oleh alur
"Tambah User" — admin **tidak bisa** mengetik NIP/nama manual; NIP & nama wajib berasal
dari hasil tarikan endpoint ini.

Sumber data saat ini adalah tabel staging `external_employee_directory` (lihat
`backend/internal/seed/external_employees.go`) yang mensimulasikan direktori pegawai
CBS/TOP Operator — pengganti integrasi riil ke sistem tersebut.

**Query param**: `source_system` — wajib, `CBS` atau `TOP_OPERATOR`.

**Response**
```json
{
  "data": {
    "source_system": "CBS",
    "employees": [
      {
        "id": "EXT-C02", "nip": "19880715", "full_name": "Maya Puspita",
        "branch_id": "uuid", "branch_name": "KC Surabaya Timur",
        "suggested_role": "SUPERVISOR", "suggested_level": 4
      }
    ]
  }
}
```
**Error**: `400 VALIDATION_ERROR` jika `source_system` bukan `CBS`/`TOP_OPERATOR`.

#### `POST /api/v1/admin/users`
Mendaftarkan pejabat baru. `nip` dan `full_name` **harus** diambil dari kandidat hasil
`GET /admin/external-employees` (alur UI mengunci kedua field ini).

**Request body**
```json
{
  "nip": "19880715",
  "username": "maya.puspita",
  "full_name": "Maya Puspita",
  "email": "maya@bprprima.co.id",
  "password": "passwordAwal123",
  "role": "SUPERVISOR",
  "level": 4,
  "limit_per_tx": 50000000,
  "limit_daily": 250000000,
  "branch_ids": ["uuid-cabang"]
}
```
Field wajib: `nip`, `username`, `full_name`, `password`, `role`, `level`.
User baru dibuat dengan `requires_pin_setup = 1` (wajib set PIN 6 digit saat login pertama).

**Response `201`**
```json
{ "success": true, "code": "CREATED", "message": "Pejabat baru berhasil didaftarkan (wajib setup PIN saat login pertama).", "data": { "id": "uuid" } }
```
**Error**: `409 DUPLICATE_USER` jika NIP/username sudah terdaftar.

#### `PUT /api/v1/admin/users/:id`
Update data pejabat (username, nama, role, level, limit, cabang).

**Request body**
```json
{
  "username": "maya.puspita",
  "full_name": "Maya Puspita",
  "email": "maya@bprprima.co.id",
  "role": "SUPERVISOR",
  "level": 4,
  "limit_per_tx": 75000000,
  "limit_daily": 375000000,
  "branch_ids": ["uuid-cabang"]
}
```
**Response**: `200 OK`, message `"Data pejabat berhasil diperbarui."`

#### `POST /api/v1/admin/users/:id/reset-pin`
Reset PIN transaksi user: PIN dihapus dan `requires_pin_setup` di-set ulang ke `true`.
Tidak ada request body.

**Response**
```json
{ "success": true, "code": "OK", "message": "PIN direset...", "data": { "user_id": "uuid", "requires_pin_setup": true } }
```

#### `POST /api/v1/admin/users/:id/unlock-device`
Membuka kunci akun (akibat gagal login/PIN berkali-kali) dan mereset counter percobaan
gagal. Tidak ada request body.

**Response**
```json
{ "success": true, "code": "OK", "message": "Akun & perangkat berhasil dibuka kuncinya.", "data": { "user_id": "uuid", "is_locked": false } }
```

---

### 4.5 Outbox *(endpoint aktif, tab UI sudah dihapus)*

#### `GET /api/v1/admin/outbox?status=NEEDS_REVIEW|SENT|...`
List event outbound (callback flg_otorisasi) ke CBS/TOP Operator, termasuk status retry.

#### `POST /api/v1/admin/outbox/:id/retrigger`
Kirim ulang manual satu event outbox yang gagal (disimulasikan selalu sukses → status
`SENT`, HTTP `200 OK`).

---

### 4.6 Matriks Limit Wewenang *(endpoint aktif, tab UI sudah dihapus)*

- `GET /api/v1/admin/limit-tiers` — list matriks limit per role/level/sumber.
- `POST /api/v1/admin/limit-tiers` — tambah baris matriks limit baru.
- `DELETE /api/v1/admin/limit-tiers/:id` — hapus baris matriks limit.

---

### 4.7 Delegasi Wewenang *(endpoint aktif, belum ada tab UI)*

- `GET /api/v1/admin/delegations` — list delegasi wewenang antar pejabat.
- `POST /api/v1/admin/delegations` — buat delegasi baru (`from_user_id`, `to_user_id`, `start_date`, `end_date`, `reason`).
- `DELETE /api/v1/admin/delegations/:id` — cabut delegasi (soft: `is_active = 0`).

---

### 4.8 Emergency Override *(endpoint aktif, belum ada tab UI)*

#### `POST /api/v1/admin/emergency-override`
Menerbitkan kode override darurat sekali pakai (berlaku 30 menit) untuk satu cabang.

**Request body**
```json
{ "branch_id": "uuid-cabang", "reason": "Sistem CBS cabang down, approval manual darurat" }
```
**Response `201`**
```json
{ "data": { "override_code": "OVR-482913", "expires_at": "2026-12-17T10:30:00Z" } }
```

---

### 4.9 Audit Trail (tab **"Audit"**)

#### `GET /api/v1/admin/audit-logs`
100 log audit terbaru milik tenant (actor, action, referensi, nominal, IP, device, hash).

#### `GET /api/v1/admin/audit-logs/export`
Export 500 log audit terbaru sebagai file CSV (`audit_logs.csv`), kolom:
`ID, Timestamp, NIP, Actor, Role, Action, ReferenceID, Amount, IP, Device, Details`.

---

### 4.10 Preferensi Profil *(bukan di bawah `/admin`, tapi ditangani `AdminHandler`)*

#### `PATCH /api/v1/profile/preferences`
Endpoint milik user yang login sendiri (bukan khusus admin) untuk update preferensi:
`is_2fa_enabled`, `is_fingerprint_enabled`, `ringtone`, `onesignal_player_id` — semua
field opsional, hanya field yang dikirim yang di-update.

---

## 5. Catatan: Endpoint yang Tidak Tampil di UI

Pada 2026-12-16, tab **"21 Modul"** (jenis transaksi), **"Outbox"**, dan **"Limit"**
dihapus dari Konsol Admin untuk menyederhanakan UI (lihat `AdminView.jsx`). Endpoint
backend terkait (§4.2, §4.5, §4.6) **tetap aktif** dan bisa dipakai langsung lewat API
atau dikembalikan ke UI kapan pun diperlukan — tidak ada perubahan pada backend untuk
penyederhanaan tab tersebut.

## 6. Alur "Tambah User" (Sourced dari CBS/TOP Operator)

Sejak 2026-12-16, pendaftaran user baru **wajib** melalui alur berikut (tidak bisa
input NIP/nama manual):

```
1. Admin klik "+ Tambah User" di tab Manajemen User.
2. Admin pilih sumber: CBS atau TOP Operator.
3. Frontend memanggil GET /admin/external-employees?source_system=<CBS|TOP_OPERATOR>
   → menampilkan kandidat pegawai yang belum onboard (NIP belum ada di tabel users).
4. Admin pilih satu kandidat → NIP & nama terkunci dari data tarikan,
   role/level/cabang terisi otomatis dari suggested_role/suggested_level/branch_id
   milik kandidat (masih bisa diubah admin).
5. Admin melengkapi username, password awal, email (opsional), plafon per transaksi.
6. Submit → POST /admin/users dengan NIP & full_name dari kandidat terpilih.
7. User baru langsung muncul di daftar dengan status "PENDING PIN"; kandidat tsb
   otomatis hilang dari tarikan berikutnya karena NIP-nya sudah ada di tabel users.
```

Ini memastikan setiap akun pejabat baru *traceable* ke satu NIP nyata pada sistem
sumber (CBS atau TOP Operator), bukan entri bebas.
