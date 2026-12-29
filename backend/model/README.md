# Model klasifikasi stunting

Simpan `best_stunting_model_dhs.joblib` (keluaran bagian 8 `DHS_model.ipynb`) di folder ini. File `*.joblib` tidak ikut Git, jadi setiap komputer atau server perlu diberi salinannya. Gunakan hanya artefak yang dibuat sendiri.

Bundle memuat pipeline, feature_columns, target_mapping, dan model_name. Urutan fitur: umur_bulan, jenis_kelamin (laki-laki 1, perempuan 0), tinggi_cm, berat_kg, asi_masih, asi_pernah_berhenti, asi_tidak_pernah. Label 0 = No dan 1 = Yes (stunting).

Aturan kategori: prediksi No menghasilkan risiko rendah. Prediksi Yes menghasilkan risiko sedang, atau tinggi bila tinggi badan di bawah -3 SD WHO. Jika file model tidak ada atau `ENABLE_ML_MODEL=false`, kategori memakai acuan WHO dan halaman hasil menampilkan keterangannya.

`MODEL_PATH` dapat diisi untuk memakai lokasi lain. Uji model dengan `python scripts/check_exported_model.py` dari folder backend.
