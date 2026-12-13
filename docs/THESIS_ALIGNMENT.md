# Pemetaan sistem StuntAware

Rujukan implementasi dan nama class: [THESIS_TRACEABILITY.md](THESIS_TRACEABILITY.md). Diagram sumber berada di `uml/`.

- Bab 1: screening awal, edukasi perbedaan indikator pertumbuhan, riwayat akun.
- Bab 2: antropometri WHO, klasifikasi biner ML, pemodelan UML, autentikasi, basis data dan pengujian.
- Bab 3: UC-01–UC-06, frontend Next.js, API FastAPI, pipeline ML, Supabase dan ERD.
- Bab 4: hasil eksperimen awal dan validasi berkelompok, pengujian API, browser, dan penyimpanan. Bukti pengujian perlu menyebut commit, lingkungan serta cakupan aktual.
- Bab 5: simpulan sesuai hasil pengujian, tanpa menyatakan validasi klinis atau efektivitas edukasi yang belum diukur.

Riwayat guest tidak disimpan di database. Hasil sementara berada dalam sessionStorage. Hasil pengguna login tersimpan melalui RPC server. Integrasi akun Supabase nyata dan evaluasi pengguna harus diuji tersendiri.