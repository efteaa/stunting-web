# Artefak model penelitian

Jalankan `python scripts/train_grouped_validation.py` dari backend setelah memasang `requirements-ml.txt`. File keluaran berada di `experiment_output/stunting_model.joblib`. Artefak juga tersedia pada workflow model_validation. Gunakan hanya artefak yang dibuat dan diverifikasi sendiri; Joblib bukan format yang aman untuk unggahan tak tepercaya.

Untuk pengujian lokal, set `MODEL_PATH` ke lokasi artefak, pasang versi pustaka sesuai metrics.json, dan gunakan `ENABLE_EXPERIMENTAL_ML=true` hanya pada lingkungan eksperimen. Default path adalah `backend/model/stunting_model.joblib`.

Bundle memuat pipeline, feature_columns, target_mapping, model_name, dan metadata evaluasi. Urutan fitur: Gender, Age, Birth Weight, Birth Length, Body Weight, Body Length, Breastfeeding. Label 0 = No dan 1 = Yes. MLModelService mengubah input API ke nama dan format tersebut. Data di luar rentang fitur pelatihan atau kategori Breastfeeding selain No tidak diproses. Pemeriksaan rentang marginal bukan validasi klinis atau jaminan dukungan kombinasi fitur.

Uji artefak aktual menggunakan `python scripts/check_exported_model.py`. Kelas biner tidak menggantikan kategori panjang/tinggi menurut umur WHO.