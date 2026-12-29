import numpy as np
import pandas as pd

# 1) Baca file Stata (ganti path sesuai lokasi file-mu)
df = pd.read_stata(r"D:\Project\Personal\Thesis\TLKR71FL.DTA",
                   convert_categoricals=False)
print(df.shape)  # (7221, 1244): 1 baris = 1 anak, 1244 kolom

# 2) Ambil kolom yang dibutuhkan saja
kolom = ["v001", "v005", "b4", "b5", "hw1", "hw2", "hw3", "hw70",
         "m4", "m34", "m55", "m18", "m19", "v106", "v190", "v025"]
df = df[kolom].copy()

# 3) Filter: anak masih hidup dan z-score TB/U valid (9996 ke atas = tidak valid)
df = df[(df["b5"] == 1) & (df["hw70"] < 9996)]

# 4) Ubah ke satuan dan nama yang mudah dibaca
data = pd.DataFrame({
    "klaster":        df["v001"],
    "bobot":          df["v005"] / 1_000_000,
    "jenis_kelamin":  df["b4"].map({1: "Laki-laki", 2: "Perempuan"}),
    "umur_bulan":     df["hw1"],
    "berat_kg":       (df["hw2"] / 10).where(df["hw2"] < 9990),
    "tinggi_cm":      (df["hw3"] / 10).where(df["hw3"] < 9990),
    "zscore_tbu":     df["hw70"] / 100,
    "status_menyusu": df["m4"].map({93: "Pernah, sudah berhenti",
                                    94: "Tidak pernah",
                                    95: "Masih menyusu"}),
    "imd":            df["m34"].map(lambda x: np.nan if pd.isna(x)
                                    else ("Ya" if x in (0, 100) else "Tidak")),
    "prelakteal":     df["m55"].map({0: "Tidak", 1: "Ya"}),
    "berat_lahir_kg": (df["m19"] / 1000).where(df["m19"] < 9000),
    "pendidikan_ibu": df["v106"].map({0: "Tidak sekolah", 1: "SD",
                                      2: "SMP/SMA", 3: "Perguruan tinggi"}),
    "kuintil_ekonomi": df["v190"],
    "tempat_tinggal": df["v025"].map({1: "Kota", 2: "Desa"}),
})

# 5) Label stunting sesuai WHO: z-score TB/U < -2
data["stunting"] = np.where(data["zscore_tbu"] < -2, "Ya", "Tidak")

# 6) Simpan (jangan di-commit ke GitHub!)
data.to_csv(r"D:\Project\Personal\Thesis\tl2016_bersih.csv", index=False)