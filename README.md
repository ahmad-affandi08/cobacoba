# Student Task Management System

Aplikasi web manajemen tugas perkuliahan modern untuk membantu mahasiswa perguruan tinggi mencatat tugas, memantau progres pengerjaan, dan mengelola *deadline* secara terpusat.

## Tech Stack
- **Framework:** Next.js 16 (App Router, React 19, TypeScript)
- **Styling & UI:** Tailwind CSS v4 + shadcn/ui + Lucide Icons
- **Database & ORM:** MySQL 8.0 + Prisma ORM v5.22
- **Validasi & Waktu:** Zod + React Hook Form + Temporal API (`temporal-polyfill`)
- **Testing:** Vitest + React Testing Library

## Fitur Aplikasi
1. **Dashboard Ringkasan & Sorotan Mendesak:** 5 kartu metrik *real-time* (`Total Tugas`, `Belum Dikerjakan`, `Sedang Dikerjakan`, `Selesai`, `Terlambat`) serta panel *Perhatian Segera* untuk tugas terlambat atau jatuh tempo `≤ 48 jam`.
2. **Manajemen Tugas Lengkap (CRUD):** Tambah tugas baru (*autocomplete* nama mata kuliah & warna kategori otomatis), ubah rincian tugas, serta hapus tugas dengan dialog konfirmasi aman.
3. **Mode Tampilan Ganda (Daftar & Papan Kanban):** Beralih instan antara tampilan daftar terurut dan papan *Kanban* 3-kolom status (`Belum Dikerjakan`, `Sedang Dikerjakan`, `Selesai`).
4. **Filter, Pencarian, & Pengurutan Dinamis:** Saring berdasarkan status dan prioritas, cari kata kunci judul/mata kuliah, serta urutkan berdasarkan *Deadline Terdekat*, *Prioritas Tertinggi*, atau *Terbaru Ditambahkan*.
5. **Mode Gelap (*Dark Mode*) & Ekspor CSV:** Dukungan tema Terang/Gelap berbasis `color-scheme` standar serta fitur unduh daftar tugas ke format CSV (kompatibel Excel/Spreadsheet).

## Cara Menjalankan Aplikasi

1. **Konfigurasi Koneksi MySQL di `.env`:**
   ```env
   DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/student_tasks_db"
   ```
2. **Sinkronisasi Skema Database MySQL:**
   ```bash
   pnpm db:push
   ```
3. **Jalankan Server Pengembangan:**
   ```bash
   pnpm dev
   ```
   Buka `http://localhost:3000` di browser Anda.
4. **Menjalankan Pengujian & Build Produksi:**
   ```bash
   pnpm test
   pnpm typecheck
   pnpm lint
   pnpm build
   ```
