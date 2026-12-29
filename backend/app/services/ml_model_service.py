import os
from pathlib import Path
from functools import lru_cache
import joblib
import pandas as pd

# Urutan fitur harus sama dengan saat pelatihan di DHS_model.ipynb.
FEATURE_COLUMNS = ["umur_bulan", "jenis_kelamin", "tinggi_cm", "berat_kg",
                   "asi_masih", "asi_pernah_berhenti", "asi_tidak_pernah"]
DEFAULT_MODEL_PATH = Path(__file__).resolve().parents[2] / "model" / "best_stunting_model_dhs.joblib"

@lru_cache(maxsize=2)
def _load_bundle(path: str):
    # Only load locally generated, trusted artifacts; never load uploads.
    return joblib.load(path)

class MLModelService:
    def __init__(self, model_path=None, enabled=None):
        self.model_path = Path(model_path or os.getenv("MODEL_PATH") or DEFAULT_MODEL_PATH)
        self.enabled = enabled if enabled is not None else os.getenv("ENABLE_ML_MODEL", "true").lower() == "true"

    def to_features(self, data):
        asi = data["breastfeeding"]
        row = {"umur_bulan": data["age_month"],
               "jenis_kelamin": 1 if data["gender"] == "male" else 0,
               "tinggi_cm": data["height_cm"], "berat_kg": data["weight_kg"],
               "asi_masih": int(asi == "still"),
               "asi_pernah_berhenti": int(asi == "stopped"),
               "asi_tidak_pernah": int(asi == "never")}
        return pd.DataFrame([row], columns=FEATURE_COLUMNS)

    def predict(self, data):
        if not self.enabled:
            return None, "model_disabled"
        if not self.model_path.is_file():
            return None, "model_not_available"
        bundle = _load_bundle(str(self.model_path))
        if not isinstance(bundle, dict) or list(bundle.get("feature_columns", [])) != FEATURE_COLUMNS:
            raise ValueError("Incompatible model artifact")
        raw = int(bundle["pipeline"].predict(self.to_features(data))[0])
        label = bundle["target_mapping"].get(raw)
        if label not in ("Yes", "No"):
            raise ValueError("Unexpected target label")
        return {"class_label": label, "raw_class": raw,
                "model_name": str(bundle["model_name"])}, "predicted"
