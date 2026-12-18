# Tuntasin — Aplikasi Manajemen Tugas Harian

**Tuntasin** (*Catat, Prioritaskan, Tuntaskan*) adalah aplikasi web manajemen tugas harian untuk membantu mahasiswa, pelajar, dan pengguna umum mencatat, memprioritaskan, dan memantau penyelesaian aktivitas harian secara terstruktur.

---

## Fitur Utama

- **Autentikasi Pengguna:** Daftar akun baru (`@gmail.com` dengan password kuat min. 8 karakter kombinasi huruf besar, huruf kecil, angka, dan simbol), masuk (login), manajemen sesi berbasis JWT, serta pemisahan data tugas dan statistik untuk setiap pengguna.
- **Dashboard Statistik:** Ringkasan total tugas, tugas belum selesai, tugas selesai, prioritas tinggi, serta progress bar persentase penyelesaian.
- **Manajemen Tugas (CRUD & Multi-Select):** Tambah tugas, lihat detail tugas, edit tugas, ubah status (`PENDING` ↔ `COMPLETED`), pilih beberapa/semua tugas untuk ditandai selesai sekaligus, atur prioritas (`LOW`, `MEDIUM`, `HIGH`), tetapkan tenggat waktu dengan kalender modern & penanda keterlambatan, dan hapus tugas dengan dialog konfirmasi.
- **Pencarian & Filter:** Cari tugas berdasarkan judul serta filter berdasarkan status dan prioritas secara bersamaan.
- **Antarmuka Modern & Responsif:** Nyaman digunakan di desktop maupun mobile, dilengkapi animasi interaksi ringan dan notifikasi pop-up modern.

---

## Teknologi yang Digunakan

| Bagian | Teknologi |
|---|---|
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, Lucide React |
| **Backend** | Node.js (ESM), Express.js, Helmet, CORS |
| **Autentikasi** | `bcryptjs` (password hashing), `jsonwebtoken` (JWT) |
| **Database & ORM** | PostgreSQL, Sequelize ORM (`pg`, `pg-hstore`) |
| **Testing** | Vitest, React Testing Library, Supertest, `@vitest/coverage-v8`, `pg-mem` |

---

## Struktur Direktori

```text
tuntasin-app/
├── frontend/              # Aplikasi web React + Vite + Tailwind CSS
├── backend/               # REST API Express + Sequelize + PostgreSQL
├── docs/PRD.md            # Product Requirements Document
├── .github/workflows/ci.yml
└── package.json           # Script runner monorepo
```

---

## Cara Menjalankan di Lokal

### Prasyarat

- **Node.js** versi 18 atau lebih baru
- **npm**
- **PostgreSQL** (lokal atau PostgreSQL service seperti Railway)

### 1. Instal Dependensi

Dari folder root proyek:

```bash
npm run install:all
```

### 2. Konfigurasi Environment Variables

Salin file contoh konfigurasi pada `backend` dan `frontend`:

**Backend (`backend/.env`):** salin dari `backend/.env.example`

```env
NODE_ENV=development
PORT=5000

# Opsi 1: Gunakan DATABASE_URL (misalnya dari PostgreSQL lokal atau Railway)
# DATABASE_URL=postgresql://postgres:password@localhost:5432/taskflow_db

# Opsi 2: Atau gunakan konfigurasi terpisah
DB_HOST=localhost
DB_PORT=5432
DB_NAME=taskflow_db
DB_USER=postgres
DB_PASSWORD=postgres

FRONTEND_URL=http://localhost:5173
JWT_SECRET=ganti-dengan-jwt-secret-yang-panjang-dan-acak
JWT_EXPIRES_IN=7d
```

**Frontend (`frontend/.env`):** salin dari `frontend/.env.example`

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Sinkronisasi Database & Isi Data Demo

Pastikan database PostgreSQL sudah tersedia, lalu jalankan:

```bash
npm --prefix backend run db:sync
npm --prefix backend run db:seed
```

### 4. Jalankan Aplikasi

Buka dua terminal terpisah:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend Web (http://localhost:5173)
npm run dev:frontend
```

Buka browser dan akses `http://localhost:5173`.

---

## Akun Demo untuk Login

Setelah menjalankan `npm --prefix backend run db:seed`, Anda dapat langsung masuk menggunakan akun demo berikut:

- **Email:** `demo@tuntasin.app`
- **Password:** `demo12345`

Anda juga dapat membuat akun baru langsung melalui tab **Daftar Akun** pada halaman login.

---

## Menjalankan Pengujian (Vitest)

```bash
# Menjalankan seluruh test backend & frontend
npm test

# Menjalankan seluruh test beserta laporan code coverage
npm run test:coverage
```

---

## Daftar Endpoint API

Base URL lokal: `http://localhost:5000/api`

- `GET /health` — Status server & koneksi database *(publik)*
- `POST /auth/register` — Registrasi akun baru *(publik)*
- `POST /auth/login` — Login akun *(publik)*
- `GET /auth/me` — Profil pengguna aktif *(Bearer JWT)*
- `GET /tasks` — Daftar tugas milik pengguna (`?search=&status=&priority=`) *(Bearer JWT)*
- `GET /tasks/stats` — Statistik dashboard milik pengguna *(Bearer JWT)*
- `GET /tasks/:id` — Detail tugas *(Bearer JWT)*
- `POST /tasks` — Tambah tugas *(Bearer JWT)*
- `PUT /tasks/:id` — Edit tugas *(Bearer JWT)*
- `PATCH /tasks/:id/status` — Ubah status tugas *(Bearer JWT)*
- `PATCH /tasks/bulk-status` — Ubah status beberapa tugas terpilih sekaligus *(Bearer JWT)*
- `DELETE /tasks/:id` — Hapus tugas *(Bearer JWT)*
