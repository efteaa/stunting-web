# Validasi tambahan model
Notebook asli Luther tetap dipertahankan sebagai eksperimen awal. Script backend/scripts/train_grouped_validation.py merupakan eksperimen tambahan, bukan hasil yang sudah ada sebelumnya. Dataset asli tidak diubah dan semua baris dipertahankan; pengelompokan menggunakan kombinasi tujuh fitur agar observasi identik tidak tersebar antar train/validation/test. Label bertentangan tetap dicatat, tidak diperbaiki secara asumtif. Rasio target efektif XGBoost setelah SMOTENC disetel 1, berbeda dari notebook awal. Karena metode split dan bobot berubah, hasil tidak dibandingkan sebagai pengaruh SMOTE semata.

Jalankan dari backend:
```
pip install -r requirements-ml.txt
python scripts/train_grouped_validation.py
```
Hasil metrics.json dan file Joblib tersimpan di backend/experiment_output. Model terpilih menggunakan F1 kelas Yes pada validation set; holdout digunakan satu kali untuk evaluasi final kandidat. Jangan mengklaim validasi klinis. File model tidak dipasang secara otomatis; aktifkan mode eksperimental hanya setelah sumber dan label dataset diperiksa. WHO tetap hasil terpisah. Model dapat memerlukan versi library yang sama dengan environment pelatihan (tercatat dalam metrics.json).