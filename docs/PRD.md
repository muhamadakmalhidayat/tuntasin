# Product Requirements Document (PRD)
# Tuntasin (implementasi spesifikasi TaskFlow) — Aplikasi Manajemen Tugas Harian

> **Catatan Penamaan Produk:** Dokumen ini mengacu pada spesifikasi PRD *TaskFlow* v1.0 dan diimplementasikan dengan nama produk resmi **Tuntasin** (`C:\tuntasin-app`). Nama **Tuntasin** dipilih agar relevan, mudah diingat, dan dekat dengan target pengguna utama (mahasiswa, pelajar, dan pengguna umum di Indonesia) dengan semangat *"Catat, Prioritaskan, Tuntaskan"*. Seluruh kebutuhan fungsional, arsitektur, struktur tabel, endpoint REST API, pengujian Vitest, serta kesiapan deployment Railway mengikuti PRD secara penuh.

| Informasi | Keterangan |
|---|---|
| Nama Produk | **Tuntasin** *(spesifikasi awal: TaskFlow)* |
| Jenis Produk | Aplikasi web manajemen tugas harian |
| Versi Dokumen | 1.0 |
| Status | Implemented (MVP) |
| Tanggal | 18 Desember 2026 |
| Target Rilis | MVP (Minimum Viable Product) |

---

## 1. Pendahuluan

### 1.1 Latar Belakang

Mahasiswa, pelajar, dan individu sering memiliki berbagai tugas serta aktivitas yang perlu diselesaikan. Pengelolaan tugas secara manual dapat menyebabkan tugas terlupakan, kesulitan menentukan prioritas, dan kurangnya pemantauan terhadap progres penyelesaian.

**Tuntasin** merupakan aplikasi manajemen tugas harian berbasis web yang dirancang untuk membantu pengguna mencatat, mengelola, memprioritaskan, dan memantau tugas melalui antarmuka yang sederhana dan mudah digunakan.

Aplikasi dikembangkan sebagai MVP dengan ruang lingkup yang terukur agar proses implementasi, pengujian perangkat lunak menggunakan Vitest, integrasi GitHub, dan deployment ke Railway dapat dilakukan secara efektif.

### 1.2 Tujuan Produk

1. Memudahkan pengguna mencatat tugas harian.
2. Memungkinkan pengguna melihat, menambahkan, mengubah, dan menghapus tugas.
3. Memungkinkan pengguna mengatur prioritas dan tenggat waktu tugas.
4. Memudahkan pengguna memantau status penyelesaian tugas.
5. Menyediakan pencarian dan filter tugas.
6. Menampilkan ringkasan tugas melalui dashboard.
7. Menyediakan kode yang dapat diuji menggunakan Vitest.
8. Mendukung pengelolaan source code melalui GitHub dan deployment melalui Railway.

### 1.3 Ruang Lingkup MVP

**Termasuk:** Dashboard ringkasan tugas, CRUD tugas, prioritas (`LOW`/`MEDIUM`/`HIGH`), deadline (`DATE`), status (`PENDING`/`COMPLETED`), pencarian berdasarkan judul, filter status & prioritas (termasuk kombinasi), PostgreSQL + Sequelize, REST API Express, Vitest + React Testing Library + Supertest, GitHub, dan Railway.

**Tidak termasuk:** Autentikasi/registrasi pengguna, kolaborasi multi-pengguna, notifikasi email/push, kalender eksternal, AI, aplikasi mobile native, pembayaran/subscription.

---

## 2. Target Pengguna

- **Mahasiswa:** Mencatat tugas kuliah, deadline, dan aktivitas akademik.
- **Pelajar:** Mengelola tugas sekolah dan kegiatan belajar.
- **Pengguna umum:** Mengatur aktivitas dan pekerjaan harian secara sederhana.

---

## 3. Teknologi yang Digunakan

- **Frontend:** React.js, Vite, Tailwind CSS, Lucide Icons
- **Backend:** Node.js, Express.js, Sequelize ORM, `pg`, `pg-hstore`, `cors`, `helmet`, `dotenv`
- **Database:** PostgreSQL (`taskflow_db`, tabel `tasks`)
- **Testing:** Vitest, React Testing Library, Supertest, `@vitest/coverage-v8`, `pg-mem` (fallback DB testing terisolasi)
- **Version Control & Deployment:** Git, GitHub, Railway

---

## 4. Kebutuhan Fungsional (FR-01 s.d. FR-12)

| ID | Fitur | Status |
|---|---|---|
| FR-01 | Dashboard ringkasan (total, belum selesai, selesai, prioritas HIGH) | Diimplementasikan |
| FR-02 | Tambah Tugas | Diimplementasikan |
| FR-03 | Daftar Tugas | Diimplementasikan |
| FR-04 | Detail Tugas (modal detail lengkap) | Diimplementasikan |
| FR-05 | Edit Tugas | Diimplementasikan |
| FR-06 | Hapus Tugas (dengan dialog konfirmasi) | Diimplementasikan |
| FR-07 | Status Tugas (`PENDING` / `COMPLETED`) | Diimplementasikan |
| FR-08 | Prioritas (`LOW` / `MEDIUM` / `HIGH`) | Diimplementasikan |
| FR-09 | Deadline (`YYYY-MM-DD`, opsional) | Diimplementasikan |
| FR-10 | Pencarian berdasarkan judul | Diimplementasikan |
| FR-11 | Filter Status | Diimplementasikan |
| FR-12 | Filter Prioritas | Diimplementasikan |

---

## 5. Struktur Database (`tasks`)

| Field | Tipe PostgreSQL | Constraint |
|---|---|---|
| `id` | `INTEGER` | `PRIMARY KEY, GENERATED ALWAYS AS IDENTITY` |
| `title` | `VARCHAR(150)` | `NOT NULL, CHECK (LENGTH(TRIM(title)) > 0)` |
| `description` | `TEXT` | `NULL` |
| `priority` | `VARCHAR(10)` | `NOT NULL, CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH'))` |
| `due_date` | `DATE` | `NULL` |
| `status` | `VARCHAR(10)` | `NOT NULL, CHECK (status IN ('PENDING', 'COMPLETED'))` |
| `created_at` | `TIMESTAMP` | `NOT NULL` |
| `updated_at` | `TIMESTAMP` | `NOT NULL` |

---

## 6. Endpoint REST API

Base URL lokal: `http://localhost:5000/api`

- `GET /tasks` — Mengambil daftar tugas (mendukung `?search=&status=&priority=`) — `200`
- `GET /tasks/stats` — Mengambil statistik dashboard dari database — `200`
- `GET /tasks/:id` — Mengambil detail tugas — `200` / `400` / `404`
- `POST /tasks` — Membuat tugas baru — `201` / `400`
- `PUT /tasks/:id` — Memperbarui tugas — `200` / `400` / `404`
- `PATCH /tasks/:id/status` — Memperbarui status tugas — `200` / `400` / `404`
- `DELETE /tasks/:id` — Menghapus tugas — `200` / `400` / `404`
- `GET /health` — Memeriksa kesehatan backend — `200`

---

## 7. Rencana Pengujian (Vitest)

- **Unit Testing:** `UT-01` s.d. `UT-09` (frontend & backend)
- **Component Testing:** `CT-01` s.d. `CT-06` (`TaskForm`, `TaskCard`, `DeleteDialog`, `Dashboard`, ditambah `FilterBar`, `TaskList`, `TaskDetailModal`, `Header`, `Toast`)
- **Integration Testing:** `IT-01` s.d. `IT-10` (Supertest terhadap seluruh endpoint `/api/tasks`, `/api/tasks/stats`, `/api/health` menggunakan PostgreSQL khusus testing `TEST_DATABASE_URL` atau PostgreSQL in-memory terisolasi `pg-mem`)
- **Target Code Coverage:** ≥ 80% pada business logic utama.
