# Deploy StuntAware (Supabase + Render + Vercel)

Urutan: Supabase dulu, lalu backend di Render, lalu frontend di Vercel, terakhir sambungkan alamatnya.

## 1. Supabase (database dan akun)
1. Buat proyek di https://supabase.com (region Singapore paling dekat).
2. SQL Editor → New query → tempel seluruh isi `supabase/schema.sql` → Run.
3. New query lagi → tempel `supabase/migrations/20261213_save_screening.sql` → Run.
4. Project Settings → API (atau API Keys): catat **Project URL**, **anon/publishable key**, dan **service_role/secret key**.
   Service role key hanya untuk Render, jangan pernah dimasukkan ke Vercel atau GitHub.
5. File `supabase/tests/bootstrap.sql` hanya untuk pengujian lokal, **jangan** dijalankan di Supabase.

## 2. Backend di Render
1. https://render.com → login dengan GitHub → New → Blueprint → pilih repo ini. Render membaca `render.yaml`.
2. Isi env var yang diminta:
   - `SUPABASE_URL` = Project URL
   - `SUPABASE_ANON_KEY` = anon/publishable key
   - `SUPABASE_SERVICE_ROLE_KEY` = service_role/secret key
   - `CORS_ORIGINS` = alamat Vercel (isi sementara `http://localhost:3000`, diganti setelah langkah 3)
3. Setelah deploy selesai, buka `https://<nama>.onrender.com/docs`. Jika halaman API muncul, backend berjalan.
   Paket gratis Render tertidur setelah ±15 menit tanpa akses; permintaan pertama bisa butuh ±1 menit.

## 3. Frontend di Vercel
1. https://vercel.com → login dengan GitHub → Add New Project → pilih repo ini.
2. **Root Directory: `frontend`** (framework terdeteksi Next.js).
3. Environment Variables:
   - `NEXT_PUBLIC_API_URL` = alamat Render, tanpa `/` di akhir
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon/publishable key
4. Deploy, lalu catat alamatnya, misalnya `https://stuntaware.vercel.app`.

## 4. Sambungkan
1. Render → Environment → ubah `CORS_ORIGINS` menjadi alamat Vercel (boleh beberapa, pisahkan koma) → simpan (otomatis redeploy).
2. Supabase → Authentication → URL Configuration: **Site URL** = alamat Vercel, tambahkan alamat yang sama di **Redirect URLs**.

## 5. Uji coba
Daftar akun → konfirmasi email → masuk → tambah profil anak → screening 2–3 kali dengan umur berbeda → buka Riwayat dan pastikan grafik muncul.
Gunakan data contoh, bukan data anak sungguhan.
