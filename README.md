# Nasab Keluarga Besar Dipo Hastono — versi Neon

Struktur: `index.html` (aplikasi) + `api/[...path].js` (penghubung ke Neon) + `package.json` + `schema.sql`.
Supabase tidak diperlukan lagi.

## Langkah 1 — Buat database Neon (±3 menit)
1. Daftar/login di https://neon.tech → **Create project** (nama bebas, mis. `nasab`).
2. Di halaman project, klik **Connect** → salin **Connection string**
   (bentuknya `postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require`). Simpan dulu.
3. Buka **SQL Editor** → tempel seluruh isi `schema.sql` → **Run**.

## Langkah 2 — Unggah ke GitHub
1. Buat repository baru di https://github.com (private boleh).
2. Upload semua isi folder ini (`index.html`, `package.json`, `schema.sql`, folder `api`).
   Pastikan nama file di dalam folder api tepat: `[...path].js`.

## Langkah 3 — Deploy di Vercel (gratis)
1. Login https://vercel.com dengan akun GitHub → **Add New → Project** → pilih repository tadi.
2. Buka **Environment Variables**, isi 5 variabel ini:

| Nama | Isi |
|---|---|
| `DATABASE_URL` | Connection string dari Neon |
| `JWT_SECRET` | Teks acak panjang (≥ 32 karakter), bebas |
| `ADMIN_USER` | Nama pengguna admin yang Anda inginkan |
| `ADMIN_PASS` | Kata sandi admin (min. 6 karakter) |

3. Klik **Deploy**. Selesai — Anda mendapat alamat `https://nama-project.vercel.app`.

## Langkah 4 — Masuk pertama kali
Buka alamat aplikasi, login dengan `ADMIN_USER` dan `ADMIN_PASS`.
Login pertama itu otomatis membuat akun **Admin**. Setelahnya, buat akun keluarga di menu **Pengguna**.
(Sesudah admin terbuat, `ADMIN_PASS` boleh dihapus dari Vercel.)

## Memindahkan data lama dari Supabase (opsional)
- Anggota keluarga: di Supabase buka Table Editor → `members` → **Export CSV**.
  Di Neon SQL Editor, masukkan lewat `INSERT INTO members(nama,pasangan,ayah,ibu,is_root) VALUES (...)`,
  atau input ulang dari menu Kelola Data jika jumlahnya sedikit.
- Akun pengguna **harus dibuat ulang** (kata sandi lama tidak bisa dipindah).

## Catatan
- Aturan akses ada di API: pengguna biasa hanya bisa membaca, tambah/ubah/hapus hanya admin.
- Lupa kata sandi? Admin hapus akunnya lalu buat ulang di menu Pengguna.
- Alternatif hosting: Netlify/Cloudflare memerlukan penyesuaian format fungsi API; Vercel paling mudah untuk paket ini.
