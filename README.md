# StuntAware

Website penelitian screening awal pertumbuhan anak dan edukasi stunting. Antarmuka menggunakan Next.js; API menggunakan FastAPI; akun dan riwayat menggunakan Supabase. Kategori risiko ditentukan oleh model XGBoost dari data DHS, dengan acuan WHO sebagai pembanding.

## Menjalankan aplikasi
1. Backend: dari folder `backend`, buat virtual environment, instal `requirements.txt`, lalu jalankan `uvicorn app.main:app --port 8000`.
2. Frontend: dari folder `frontend`, salin `.env.example` menjadi `.env.local`, atur URL API, jalankan `npm install` dan `npm run dev`. Buka http://localhost:3000.
3. Untuk fitur akun, siapkan proyek Supabase uji dan terapkan `supabase/schema.sql` serta migrasi `supabase/migrations/20261213_save_screening.sql`. Lihat [konfigurasi lokal](docs/LOCAL_SETUP_REVIEW.md). Service-role key hanya boleh digunakan di server.

## Struktur
- `frontend/app`: halaman Beranda, Daftar, Masuk, Data Anak, Screening, Hasil, Riwayat, Edukasi dan Bantuan.
- `frontend/controllers`, `frontend/repositories`: autentikasi, profil, riwayat, dan request screening.
- `backend/app/controllers`, `services`, `repositories`: penerimaan API, logika klasifikasi, adapter model dan penyimpanan.
- `backend/scripts`: eksperimen validasi berkelompok dan uji model terlatih.
- `supabase`: skema, kebijakan akses dan transaksi penyimpanan.
- `docs/uml`: sumber diagram implementasi; [pemetaan use case](docs/THESIS_TRACEABILITY.md).

## Model dan pengujian
Notebook asli berisi eksperimen awal. [Validasi tambahan](docs/ML_VALIDATION.md) menghasilkan artefak Joblib beserta metrik. Website memakai model dari `DHS_model.ipynb`; salin file `.joblib` ke `backend/model` sesuai [petunjuk model](backend/model/README.md).

`python -m pytest -q` dari backend menjalankan uji API. Workflow GitHub Actions menjalankan build Next.js, Playwright, validasi model, dan pengujian SQL pada PostgreSQL uji. Uji PostgreSQL menggunakan fixture autentikasi, bukan proyek Supabase nyata. Hasil dan cakupan dilaporkan terpisah.

Demo statis lama pada GitHub Pages bukan deployment aplikasi ini. Gunakan data contoh; hasil screening bukan diagnosis atau prediksi kejadian stunting masa depan.
