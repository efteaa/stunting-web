# Pengujian fungsional

| Skenario | Ekspektasi |
|---|---|
| GET /health | HTTP 200 |
| Guest dengan antropometri valid, ML tidak aktif | Hasil WHO, saved=false |
| Nama guest kosong | Diperbolehkan |
| Usia/tinggi/berat invalid atau presisi tidak sesuai database | HTTP 422 |
| Profile ID tanpa token | HTTP 401 |
| Token kosong | HTTP 401 |
| Token tanpa profile ID | HTTP 422 |
| File ML hilang atau input di luar rentang | Status eksplisit; kelas ML tidak tersedia |
| Model terlatih dengan input yang didukung | Label Yes/No terpisah dari WHO |
| Register/login/logout | Sesi sah dan navigasi sesuai (perlu Supabase nyata) |
| CRUD profil dan riwayat akun | Hanya data milik akun (perlu Supabase nyata) |
| RLS dan RPC | Uji SQL lintas akun, konsistensi ID, rollback dan cascade |
| Browser desktop/mobile | Alur guest, validasi, reset dan hasil |

Bukti dijalankan melalui pytest, Playwright, script model dan test SQL. Lihat GitHub Actions untuk hasil aktual. Fixture database bukan pengujian Supabase Auth atau PostgREST nyata.