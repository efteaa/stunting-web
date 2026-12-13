# StuntAware – pemetaan rancangan dan implementasi
Acuan: PreThesis Proposal-4, halaman tercetak 78–86 (PDF 80–88), UC-01–UC-06. Dokumen ini merupakan catatan pengembangan, bukan bukti bahwa seluruh fitur telah diuji. Class Diagram terbaru Luther belum tercantum dalam proposal tersebut; diagram di folder uml memodelkan class yang benar-benar dibuat pada branch ini.

## Kontrak use case
| ID | Boundary (route) | Controller | Service/repository | Status verifikasi |
|---|---|---|---|---|
| UC-01 Register / Login | /register, /login | AuthController | Supabase Auth | implementasi ada, akun nyata belum diuji |
| UC-02 Mengelola Data Anak | /children | ChildController | ChildRepository, Supabase RLS | CRUD ditulis, integrasi database belum diuji |
| UC-03 Memasukkan Data Antropometri | /screening | frontend ScreeningController | ChildController untuk pemilihan profil | API lokal diuji; UI perlu uji browser |
| UC-04 Prediksi Risiko Stunting | /screening, /result | backend ScreeningController | ScreeningService, ScreeningRepository | WHO lokal diuji; ML final belum tervalidasi |
| UC-04.1 Validasi Data Input | /screening | backend ScreeningController | ScreeningInput (Pydantic) | API lokal diuji |
| UC-04.2 Klasifikasi Model ML | /screening, /result | backend ScreeningController | MLModelService | kontrak Joblib diuji dengan fixture; model nyata belum terpasang |
| UC-04.3 Hasil Klasifikasi | /result | frontend ScreeningController | ScreeningService | API lokal diuji; tampilan perlu uji browser |
| UC-05 Membaca Edukasi | /education | Education page | konten statis | belum diuji browser |
| UC-06 Melihat Riwayat | /history | HistoryController | HistoryRepository | perlu uji Supabase |
| Fitur navigasi pendukung | /, /contact, Keluar | Home/Contact page, AuthController | Supabase Auth untuk keluar | bukan tambahan UC inti tanpa revisi diagram |

## Nama class dan file
- Frontend: gunakan PascalCase untuk class JavaScript; file route Next.js tetap page.js (konvensi framework), nama fungsi komponen menjelaskan layar. Backend: gunakan PascalCase untuk class Python, snake_case untuk nama modul.
- `frontend/controllers/ScreeningController.js`: ScreeningController.predict(payload, session).
- `backend/app/controllers/screening_controller.py`: ScreeningController.predict(payload, authorization).
- `backend/app/services/screening_service.py`: ScreeningService.classify(payload).
- `backend/app/services/ml_model_service.py`: MLModelService.to_features(data), predict(data).
- `backend/app/repositories/screening_repository.py`: ScreeningRepository.save(token, payload, result).
- `backend/app/schemas.py`: ScreeningInput dan PredictionOutput.
- `frontend/controllers/AuthController.js`: signUp, signIn, signOut.
- `frontend/controllers/ChildController.js`: list, save, remove; `frontend/repositories/ChildRepository.js`: list, create, update, remove.
- `frontend/controllers/HistoryController.js`: list; `frontend/repositories/HistoryRepository.js`: list.

## Keputusan desain yang perlu dituliskan pada Bab 3
1. Nama anak opsional untuk guest; guest tidak menyimpan data di database. Result menggunakan sessionStorage sementara, bukan localStorage riwayat.
2. Akun yang ingin menyimpan pemeriksaan memilih profil anak terlebih dahulu. UC-03 perlu diperjelas: jika belum ada profil, pengguna membuat profil melalui UC-02.
3. Model biner Yes/No bukan kategori severity WHO. Hasil keduanya ditampilkan terpisah; rekomendasi mengacu pada screening antropometri, bukan probabilitas risiko masa depan.
4. Dataset asli memuat tujuh fitur, tetapi Breastfeeding selalu No. Model dinonaktifkan secara default; aktivasi eksperimental membutuhkan verifikasi definisi label, satuan, cakupan fitur, dan hasil validasi. Tidak ada klaim diagnosis.
5. SQL lama dipertahankan untuk kompatibilitas (parent_education dan economic_index nullable); kedua atribut bukan fitur ML dan tidak dikirim form baru. Migrasi RPC baru tidak menambah entity.
6. Konten edukasi saat ini statis. Tabel education_articles adalah rancangan penyimpanan konten, belum sumber konten halaman.
7. Screenshot Bab 4 harus berasal dari aplikasi yang benar-benar berjalan dengan data contoh. Jangan gunakan gambar storyboard sebagai bukti implementasi.

## Uji keamanan integrasi yang wajib diselesaikan
- Registrasi, verifikasi email, login, logout; dua akun uji terpisah.
- Akun B tidak dapat SELECT, UPDATE, DELETE anak akun A atau membaca riwayatnya.
- Request /predict menggunakan token B dan child_id akun A harus ditolak; tidak ada measurement/prediction yang dibuat.
- Guest tidak membuat measurement/prediction.
- Client anon/authenticated tidak dapat mengeksekusi RPC save_screening_result.
- Jika penyimpanan prediction gagal, measurement ikut rollback.
- Service role key hanya di backend. Jangan commit file .env atau data kesehatan riil.

## Ketentuan laporan
Briefing BINUS Semester Ganjil 2026/2027 halaman 32: 40–80 halaman laporan (pengecualian sesuai slide), minimum 20 referensi jurnal/buku lima tahun terakhir. Timescape adalah acuan format, bukan sumber teks. Setelah implementasi dan evaluasi pengguna selesai, perbarui 3.6–3.8, 4.1–4.4, Bab 5, daftar gambar/tabel, dan nomor halaman; pertahankan data dan foto proposal asli di laporan atau lampiran.
