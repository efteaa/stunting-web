# Black-box testing StuntAware

Nomor test sama dengan nomor baris pada Tabel 4.3 (`guest.spec.js`) dan Tabel 4.4 (`login.spec.js`).

1. Jalankan backend (dari folder `backend`): `python -m uvicorn app.main:app --port 8000 --env-file .env`
2. Jalankan frontend (dari folder `frontend`): `npm run dev`
3. Dari folder `frontend`, di terminal lain: `npm install`, lalu `npm run test:e2e`
4. Lihat laporan: `npm run test:report`

## Akun uji untuk skenario login
Buat file `frontend/.env.e2e` (tidak ikut Git). Tanpa file ini, skenario login dilewati.

```
E2E_EMAIL=
E2E_PASSWORD=
E2E_EMAIL_2=
E2E_PASSWORD_2=
```

Akun kedua opsional dan harus belum pernah screening (baris 10 dan 15). Gunakan akun uji, bukan akun asli.
Test login hanya membuat dan menghapus profil berawalan "Uji Otomatis". Baris 1 (Register) diuji manual.
