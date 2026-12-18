# Product Requirements Document (PRD)
# Tuntasin — Aplikasi Manajemen Tugas Harian

| Informasi | Keterangan |
|---|---|
| Nama Produk | **Tuntasin** |
| Tagline | *Catat, Prioritaskan, Tuntaskan* |
| Jenis Produk | Aplikasi web manajemen tugas harian |
| Versi Dokumen | 1.1 (Diperbarui sesuai implementasi final) |
| Status | Implemented |
| Tanggal | 18 Desember 2026 |
| Target Rilis | MVP + Autentikasi Pengguna |

---

## 1. Pendahuluan

### 1.1 Latar Belakang

Mahasiswa, pelajar, dan individu sering memiliki berbagai tugas serta aktivitas yang perlu diselesaikan. Pengelolaan tugas secara manual dapat menyebabkan tugas terlupakan, kesulitan menentukan prioritas, dan kurangnya pemantauan terhadap progres penyelesaian.

**Tuntasin** merupakan aplikasi manajemen tugas harian berbasis web yang dirancang untuk membantu pengguna mencatat, mengelola, memprioritaskan, dan memantau tugas melalui antarmuka yang responsif, modern, dan mudah digunakan—dilengkapi sistem autentikasi pengguna agar data tugas setiap pengguna terpisah dan aman.

### 1.2 Tujuan Produk

1. Memudahkan pengguna mendaftar, masuk, dan mengelola ruang tugas pribadinya secara terpisah.
2. Memudahkan pengguna mencatat tugas harian lengkap dengan deskripsi, prioritas, dan tenggat waktu.
3. Memungkinkan pengguna melihat, menambahkan, melihat detail, mengubah, menandai selesai, dan menghapus tugas.
4. Menyediakan pencarian berdasarkan judul serta filter berdasarkan status dan prioritas secara bersamaan.
5. Menampilkan ringkasan statistik dan progres penyelesaian tugas melalui dashboard.
6. Menyediakan kode yang teruji secara otomatis menggunakan Vitest, React Testing Library, dan Supertest.
7. Mendukung pengelolaan source code melalui GitHub dan deployment melalui Railway.

### 1.3 Ruang Lingkup Aplikasi

**Termasuk dalam ruang lingkup:**

- Autentikasi pengguna: Registrasi akun baru (`POST /api/auth/register`), Login (`POST /api/auth/login`), verifikasi sesi JWT (`GET /api/auth/me`), dan Logout.
- Isolasi data tugas dan statistik dashboard per pengguna (`user_id`).
- Dashboard ringkasan tugas (Total, Belum Selesai, Selesai, Prioritas Tinggi, dan Progress Bar).
- CRUD tugas (Create, Read, Update, Delete dengan dialog konfirmasi) & Modal Detail Tugas.
- Pengaturan prioritas (`LOW`, `MEDIUM`, `HIGH`), deadline (`DATE`), dan status (`PENDING`, `COMPLETED`).
- Pencarian berdasarkan judul serta filter status dan prioritas (dapat digabung) + tombol Reset.
- Antarmuka responsif (desktop & mobile), animasi micro-interaction, dan notifikasi toast modern.
- Penyimpanan persisten pada PostgreSQL melalui Sequelize ORM.
- Pengujian otomatis (unit, component, dan integration testing) menggunakan Vitest.
- Kesiapan deployment ke Railway & CI GitHub Actions.

**Tidak termasuk dalam ruang lingkup:**

- Kolaborasi atau pembagian tugas antar pengguna.
- Notifikasi email atau push notification.
- Integrasi kalender eksternal.
- Fitur AI, aplikasi mobile native, atau pembayaran/subscription.

---

## 2. Target Pengguna

- **Mahasiswa:** Mencatat tugas kuliah, deadline, dan aktivitas akademik.
- **Pelajar:** Mengelola tugas sekolah dan kegiatan belajar.
- **Pengguna umum:** Mengatur aktivitas dan pekerjaan harian secara sederhana dan terstruktur.

---

## 3. Teknologi yang Digunakan

| Komponen | Teknologi | Keterangan |
|---|---|---|
| Frontend | React.js (v18) | Antarmuka web interaktif berbasis komponen. |
| Build Tool | Vite (v6) | Development server cepat dan production bundler. |
| Styling & Ikon | Tailwind CSS, Lucide React | Tampilan responsif dengan animasi modern. |
| Backend | Node.js, Express.js | REST API sisi server dengan middleware modular. |
| Keamanan & Auth | `bcryptjs`, `jsonwebtoken`, `helmet`, `cors` | Hashing password, autentikasi JWT, dan proteksi HTTP headers. |
| Database & ORM | PostgreSQL, Sequelize, `pg`, `pg-hstore` | Penyimpanan relasional persisten (`users` & `tasks`). |
| Testing | Vitest, React Testing Library, Supertest, `pg-mem` | Unit, component, dan API integration testing terisolasi. |
| Version Control & CI | Git, GitHub, GitHub Actions | Pengelolaan source code dan automated test pipeline. |
| Deployment | Railway | Hosting Frontend, Backend, dan PostgreSQL service. |

---

## 4. Arsitektur Sistem

```mermaid
flowchart TD
    U["Pengguna"] --> FE["Frontend React + Vite + Tailwind"]
    FE --> AUTH["AuthPage (Login / Register)"]
    FE --> API["REST API + JWT Bearer"]
    API --> BE["Backend Node.js + Express"]
    BE --> MW["Auth & Validation Middleware"]
    MW --> ORM["Sequelize ORM"]
    ORM --> DB[("PostgreSQL (users & tasks)")]

    FE --> FTEST["Vitest + React Testing Library"]
    BE --> BTEST["Vitest + Supertest"]
```

---

## 5. Kebutuhan Fungsional

| ID | Fitur | Deskripsi | Status |
|---|---|---|---|
| FR-00 | Autentikasi | Pengguna dapat mendaftar akun (`@gmail.com` & password kuat min. 8 karakter), login, mempertahankan sesi, dan logout; data tugas terpisah per pengguna. | Implemented |
| FR-01 | Dashboard | Menampilkan total tugas, belum selesai, selesai, prioritas HIGH, dan persentase progres milik pengguna. | Implemented |
| FR-02 | Tambah Tugas | Pengguna dapat membuat tugas baru (judul wajib, deskripsi opsional, prioritas wajib, deadline opsional, status default `PENDING`). | Implemented |
| FR-03 | Daftar Tugas | Menampilkan daftar tugas beserta indikator prioritas, status, deadline, dan penanda terlambat. | Implemented |
| FR-04 | Detail Tugas | Menampilkan modal detail lengkap tugas termasuk deskripsi, deadline, dan waktu pembuatan. | Implemented |
| FR-05 | Edit Tugas | Pengguna dapat memperbarui seluruh field tugas yang tersimpan di database. | Implemented |
| FR-06 | Hapus Tugas | Pengguna dapat menghapus tugas melalui dialog konfirmasi. | Implemented |
| FR-07 | Status & Pilih Massal | Pengguna dapat menandai tugas `PENDING` atau `COMPLETED`, serta memilih beberapa/semua tugas untuk ditandai selesai sekaligus. | Implemented |
| FR-08 | Prioritas | Pengguna dapat memilih `LOW`, `MEDIUM`, atau `HIGH`. | Implemented |
| FR-09 | Deadline | Pengguna dapat menetapkan tanggal tenggat (`YYYY-MM-DD`). | Implemented |
| FR-10 | Pencarian | Pengguna dapat mencari tugas berdasarkan kata kunci judul. | Implemented |
| FR-11 | Filter Status | Pengguna dapat memfilter tugas berdasarkan `PENDING` atau `COMPLETED`. | Implemented |
| FR-12 | Filter Prioritas | Pengguna dapat memfilter tugas berdasarkan `LOW`, `MEDIUM`, atau `HIGH` (dapat digabung dengan filter status & pencarian). | Implemented |

---

## 6. Struktur Database PostgreSQL

### 6.1 Tabel `users`

| Field | Tipe PostgreSQL | Constraint | Deskripsi |
|---|---|---|---|
| `id` | `INTEGER` | `PRIMARY KEY, GENERATED ALWAYS AS IDENTITY` | ID pengguna unik. |
| `name` | `VARCHAR(100)` | `NOT NULL, CHECK (LENGTH(TRIM(name)) >= 2)` | Nama lengkap pengguna. |
| `email` | `VARCHAR(150)` | `NOT NULL, UNIQUE` | Alamat email pengguna (lowercase). |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Hash password menggunakan `bcryptjs`. |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Waktu pendaftaran. |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Waktu pembaruan. |

### 6.2 Tabel `tasks`

| Field | Tipe PostgreSQL | Constraint | Deskripsi |
|---|---|---|---|
| `id` | `INTEGER` | `PRIMARY KEY, GENERATED ALWAYS AS IDENTITY` | ID tugas unik. |
| `user_id` | `INTEGER` | `NULL, REFERENCES users(id) ON DELETE CASCADE` | Pemilik tugas. |
| `title` | `VARCHAR(150)` | `NOT NULL, CHECK (LENGTH(TRIM(title)) > 0)` | Judul tugas (maks 150 karakter). |
| `description` | `TEXT` | `NULL` | Deskripsi tugas. |
| `priority` | `VARCHAR(10)` | `NOT NULL, CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH'))` | Prioritas tugas. |
| `due_date` | `DATE` | `NULL` | Tanggal deadline. |
| `status` | `VARCHAR(10)` | `NOT NULL, CHECK (status IN ('PENDING', 'COMPLETED'))` | Status tugas. |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Waktu pembuatan. |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Waktu pembaruan. |

---

## 7. Spesifikasi REST API

Base URL lokal: `http://localhost:5000/api`

| Method | Endpoint | Autentikasi | Fungsi | Status Sukses |
|---|---|---|---|---|
| `GET` | `/health` | Publik | Memeriksa kesehatan backend & koneksi database | `200` |
| `POST` | `/auth/register` | Publik | Mendaftarkan akun baru & mengembalikan token JWT | `201` |
| `POST` | `/auth/login` | Publik | Autentikasi pengguna & mengembalikan token JWT | `200` |
| `GET` | `/auth/me` | Bearer JWT | Mengambil profil pengguna yang sedang login | `200` |
| `GET` | `/tasks` | Bearer JWT | Mengambil daftar tugas milik pengguna (`?search=&status=&priority=`) | `200` |
| `GET` | `/tasks/stats` | Bearer JWT | Mengambil statistik dashboard milik pengguna | `200` |
| `GET` | `/tasks/:id` | Bearer JWT | Mengambil detail tugas milik pengguna | `200` |
| `POST` | `/tasks` | Bearer JWT | Membuat tugas baru milik pengguna | `201` |
| `PUT` | `/tasks/:id` | Bearer JWT | Memperbarui tugas milik pengguna | `200` |
| `PATCH` | `/tasks/:id/status` | Bearer JWT | Memperbarui status tugas milik pengguna | `200` |
| `PATCH` | `/tasks/bulk-status` | Bearer JWT | Memperbarui status banyak tugas terpilih sekaligus | `200` |
| `DELETE` | `/tasks/:id` | Bearer JWT | Menghapus tugas milik pengguna | `200` |

HTTP Status Code yang digunakan: `200` (OK), `201` (Created), `400` (Bad Request), `401` (Unauthorized), `404` (Not Found), `409` (Conflict / Email Duplikat), dan `500` (Internal Server Error tanpa membocorkan detail internal/credential).

---

## 8. Pengujian Otomatis (Vitest)

- **Backend (`backend/src/tests/`):**
  - Unit Tests (`taskValidator.test.js`, `authValidator.test.js`): validasi tugas, judul, prioritas, status, filter, search, statistik, serta validasi register/login (`17` test).
  - Integration Tests (`tasks.api.test.js`, `auth.api.test.js`): endpoint CRUD, stats, health, register, login, proteksi token `401`, duplikasi email `409`, serta isolasi data antar pengguna (`15` test).
- **Frontend (`frontend/src/tests/`):**
  - Unit Tests (`taskUtils.test.js`, `authUtils.test.js`): validasi form tugas, utilitas tanggal, kalkulasi statistik, filter, serta validasi & penyimpanan sesi auth (`14` test).
  - Component Tests (`TaskForm`, `TaskCard`, `DeleteDialog`, `Dashboard`, `AuthPage`, `FilterBar`, `TaskList`, `TaskDetailModal`, `Header`, `Toast`): (`20` test).
- Target code coverage business logic minimal 80% terpenuhi.

---

## 9. Deployment & Environment Variables

### Backend (Railway Service — Root Directory: `backend`)
- `NODE_ENV=production`
- `PORT=5000`
- `DATABASE_URL=${{Postgres.DATABASE_URL}}` *(deteksi SSL otomatis di `env.js` untuk host internal Railway maupun public proxy `*.rlwy.net`)*
- `JWT_SECRET=<string-acak-yang-kuat>`
- `JWT_EXPIRES_IN=7d`
- `FRONTEND_URL=https://domain-frontend-anda.up.railway.app`

### Frontend (Railway Service — Root Directory: `frontend`)
- `VITE_API_URL=https://domain-backend-anda.up.railway.app/api`
