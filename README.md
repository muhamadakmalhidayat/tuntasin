# Tuntasin — Aplikasi Manajemen Tugas Harian

**Tuntasin** (*Catat, Prioritaskan, Tuntaskan*) adalah aplikasi web manajemen tugas harian berbasis MVP yang dibangun sesuai **Product Requirements Document (PRD)** untuk membantu mahasiswa, pelajar, dan pengguna umum mencatat, memprioritaskan, dan memantau penyelesaian tugas harian.

---

## Fitur Utama (MVP)

- **Autentikasi Pengguna & Isolasi Data:** Fitur registrasi (`Daftar Akun`), login (`Masuk`), sesi JWT aman, serta pemisahan data tugas dan statistik per pengguna (`user_id`).
- **Dashboard Statistik (`FR-01`):** Menampilkan total tugas, jumlah belum selesai (`PENDING`), jumlah selesai (`COMPLETED`), jumlah prioritas tinggi (`HIGH`), serta persentase progres penyelesaian langsung dari PostgreSQL.
- **Manajemen Tugas Lengkap (`FR-02` – `FR-06`):** Tambah tugas, daftar tugas, modal detail tugas, edit tugas, dan hapus tugas dengan dialog konfirmasi.
- **Status, Prioritas, & Deadline (`FR-07` – `FR-09`):** Ubah status cepat (`PENDING` ↔ `COMPLETED`), prioritas (`LOW`, `MEDIUM`, `HIGH`), serta tenggat waktu opsional dengan indikator keterlambatan.
- **Pencarian & Filter Gabungan (`FR-10` – `FR-12`):** Cari berdasarkan judul, filter berdasarkan status, filter berdasarkan prioritas, dapat digunakan secara bersamaan, serta tombol reset untuk kembali ke seluruh tugas.
- **Pengujian Otomatis (Vitest):** Unit test (`UT-01`–`UT-09`), Component test (`CT-01`–`CT-06`), dan API Integration test (`IT-01`–`IT-10`) dengan target code coverage ≥ 80%.

---

## Arsitektur & Teknologi

| Lapisan | Teknologi |
|---|---|
| Frontend | React 18, Vite 6, Tailwind CSS 3, Lucide React |
| Backend | Node.js (ESM), Express.js, Helmet, CORS |
| Database & ORM | PostgreSQL, Sequelize ORM (`pg`, `pg-hstore`) |
| Testing | Vitest, React Testing Library, Supertest, `@vitest/coverage-v8`, `pg-mem` |
| Deployment | GitHub & Railway |

---

## Struktur Direktori

```text
tuntasin-app/
├── frontend/
│   ├── src/
│   │   ├── components/    # Header, Dashboard, FilterBar, TaskForm, TaskList, TaskCard, TaskDetailModal, DeleteDialog, Toast
│   │   ├── pages/         # HomePage
│   │   ├── services/      # taskApi (REST client)
│   │   ├── utils/         # taskUtils (validasi, filter, statistik, format tanggal)
│   │   └── tests/         # Unit tests & Component tests (Vitest + RTL)
│   ├── .env.example
│   ├── railway.json
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── config/        # env.js, database.js, schema.sql, syncDb.js, seed.js
│   │   ├── models/        # Task Sequelize model
│   │   ├── services/      # Business logic & query database
│   │   ├── controllers/   # HTTP request/response handler
│   │   ├── routes/        # /api/health, /api/tasks, /api/tasks/stats
│   │   ├── middlewares/   # Validasi input & error handler terpusat
│   │   ├── utils/         # taskValidator
│   │   └── tests/         # Unit tests & Supertest integration tests
│   ├── .env.example
│   ├── railway.json
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── docs/
│   └── PRD.md
├── .github/workflows/ci.yml
├── .gitignore
├── package.json
└── README.md
```

---

## Prasyarat

- **Node.js** versi 18 atau lebih baru (teruji di Node.js v24)
- **npm** versi 9+
- **PostgreSQL** 14+ (lokal atau PostgreSQL service di Railway)

---

## Instalasi & Konfigurasi Lokal

### 1. Instal Dependensi

Dari folder root `C:\tuntasin-app`:

```bash
npm run install:all
```

Atau secara terpisah:

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Siapkan Database PostgreSQL

Buat database PostgreSQL baru bernama `taskflow_db` (sesuai PRD Bagian 6.1):

```sql
CREATE DATABASE taskflow_db;
```

*(Opsional)* Anda dapat menjalankan skema SQL langsung dari `backend/src/config/schema.sql`, atau biarkan Sequelize melakukan sinkronisasi otomatis saat server dijalankan.

### 3. Konfigurasi Environment Variables

**Backend (`backend/.env`):** salin dari `backend/.env.example`

```env
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=taskflow_db
DB_USER=postgres
DB_PASSWORD=postgres
DB_SSL=false
FRONTEND_URL=http://localhost:5173
JWT_SECRET=ganti-dengan-jwt-secret-yang-panjang-dan-acak
JWT_EXPIRES_IN=7d
```

**Frontend (`frontend/.env`):** salin dari `frontend/.env.example`

```env
VITE_API_URL=http://localhost:5000/api
```

> **Penting:** File `.env` sudah masuk ke `.gitignore` dan **tidak boleh** di-commit ke GitHub.

### 4. Sinkronisasi & Contoh Data (Opsional)

```bash
npm --prefix backend run db:sync
npm --prefix backend run db:seed
```

Perintah `db:seed` akan membuat **akun demo** beserta 3 contoh tugas:
- **Email:** `demo@tuntasin.app`
- **Password:** `demo12345`

*(Anda juga dapat langsung membuat akun baru kapan saja melalui tab **Daftar Akun** pada halaman login.)*

### 5. Menjalankan Aplikasi Secara Lokal

Buka 2 terminal terpisah:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend React + Vite (http://localhost:5173)
npm run dev:frontend
```

---

## Daftar Endpoint REST API

Base URL lokal: `http://localhost:5000/api`

| Method | Endpoint | Fungsi | Status Sukses |
|---|---|---|---|
| `GET` | `/health` | Memeriksa kesehatan backend & status koneksi DB | `200` |
| `POST` | `/auth/register` | Mendaftarkan akun pengguna baru & mengembalikan JWT | `201` |
| `POST` | `/auth/login` | Login pengguna & mengembalikan JWT | `200` |
| `GET` | `/auth/me` | Mengambil profil pengguna yang sedang login *(Bearer token)* | `200` |
| `GET` | `/tasks` | Mengambil daftar tugas milik pengguna *(Bearer token, `?search=&status=&priority=`)* | `200` |
| `GET` | `/tasks/stats` | Mengambil ringkasan statistik dashboard milik pengguna *(Bearer token)* | `200` |
| `GET` | `/tasks/:id` | Mengambil detail tugas milik pengguna *(Bearer token)* | `200` |
| `POST` | `/tasks` | Membuat tugas baru *(Bearer token)* | `201` |
| `PUT` | `/tasks/:id` | Memperbarui seluruh informasi tugas *(Bearer token)* | `200` |
| `PATCH` | `/tasks/:id/status` | Mengubah status tugas (`PENDING` / `COMPLETED`) *(Bearer token)* | `200` |
| `DELETE` | `/tasks/:id` | Menghapus tugas *(Bearer token)* | `200` |

---

## Menjalankan Pengujian (Vitest)

Seluruh unit test, component test, dan integration test dapat dijalankan dengan perintah berikut:

```bash
# Jalankan seluruh pengujian (backend + frontend)
npm test

# Jalankan pengujian beserta laporan code coverage
npm run test:coverage

# Jalankan hanya backend atau hanya frontend
npm run test:backend
npm run test:frontend
```

### Isolasi Database untuk Integration Test

- Secara default (`NODE_ENV=test`), integration test backend menggunakan **PostgreSQL in-memory terisolasi (`pg-mem`)** sehingga test dapat langsung berjalan tanpa menyentuh database development atau production.
- Jika Anda ingin menjalankan integration test terhadap server PostgreSQL khusus testing, set environment variable `TEST_DATABASE_URL`:

```bash
TEST_DATABASE_URL=postgresql://postgres:password@localhost:5432/taskflow_test_db npm --prefix backend test
```

> **Jangan pernah** mengarahkan `TEST_DATABASE_URL` ke database production.

---

## Alur Git & GitHub

```bash
git checkout -b feature/nama-fitur
git add .
git commit -m "feat: deskripsi perubahan"
git push -u origin feature/nama-fitur
```

Jalankan `npm test` sebelum melakukan merge Pull Request ke branch `main`. Workflow GitHub Actions tersedia pada `.github/workflows/ci.yml`.

---

## Deployment ke Railway

Aplikasi ini sudah dilengkapi `backend/railway.json` dan `frontend/railway.json` agar siap di-deploy ke **Railway** dalam satu project dengan 3 service:

### 1. PostgreSQL Service
- Tambahkan **PostgreSQL** service di Railway Project Anda (misalnya bernama `Postgres`).

### 2. Backend Service
- Hubungkan repository GitHub Anda ke Railway dan atur **Root Directory** = `backend`.
- Railway akan menggunakan `backend/railway.json` (`npm start`, healthcheck `/api/health`).
- Tambahkan **Environment Variables**:
  ```env
  NODE_ENV=production
  PORT=5000
  DATABASE_URL=${{Postgres.DATABASE_URL}}
  JWT_SECRET=isi-dengan-string-acak-minimal-32-karakter
  JWT_EXPIRES_IN=7d
  FRONTEND_URL=https://your-frontend-domain.up.railway.app
  ```
  *(Jika menggunakan koneksi internal `DATABASE_PRIVATE_URL` yang tidak memakai SSL, set `DB_SSL=false`.)*

### 3. Frontend Service
- Hubungkan repository GitHub yang sama sebagai service kedua dan atur **Root Directory** = `frontend`.
- Railway akan menggunakan `frontend/railway.json` (`npm run build` lalu `npm start`).
- Tambahkan **Environment Variable**:
  ```env
  VITE_API_URL=https://your-backend-domain.up.railway.app/api
  ```
- Setelah Frontend memperoleh domain publik, pastikan nilainya diisikan pada variabel `FRONTEND_URL` di Backend Service agar CORS mengizinkan akses dari frontend.

---

## Keamanan & Isolasi Data

Setiap akun pengguna memiliki password yang di-hash menggunakan `bcryptjs`, sesi terautentikasi menggunakan JWT (`jsonwebtoken`), dan seluruh endpoint `/api/tasks` terproteksi sehingga setiap pengguna hanya dapat melihat dan mengelola tugas miliknya sendiri. Pastikan Anda mengatur `JWT_SECRET` yang kuat pada Railway Variables sebelum aplikasi digunakan secara publik.
