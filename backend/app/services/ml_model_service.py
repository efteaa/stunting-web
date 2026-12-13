import os
from pathlib import Path
from functools import lru_cache
import joblib
import pandas as pd

FEATURE_COLUMNS = ["Gender", "Age", "Birth Weight", "Birth Length", "Body Weight", "Body Length", "Breastfeeding"]
DEFAULT_MODEL_PATH = Path(__file__).resolve().parents[2] / "model" / "stunting_model.joblib"

@lru_cache(maxsize=2)
def _load_bundle(path: str):
    # Only load locally generated, trusted artifacts; never load uploads.
    return joblib.load(path)

class MLModelService:
    def __init__(self, model_path=None, enabled=None):
        self.model_path = Path(model_path or os.getenv("MODEL_PATH", str(DEFAULT_MODEL_PATH)))
        self.enabled = enabled if enabled is not None else os.getenv("ENABLE_EXPERIMENTAL_ML", "").lower() == "true"

    def to_features(self, data):
        ranges = {"age_month": (6, 48), "birth_weight_kg": (2, 3.1),
                  "birth_length_cm": (48, 50), "weight_kg": (2.9, 10.5),
                  "height_cm": (49, 92.7)}
        # The original CSV contains only Breastfeeding=No. Do not extrapolate.
        if data.get("breastfeeding") != "no":
            return None
        if any(data.get(k) is None or not lo <= data[k] <= hi for k, (lo, hi) in ranges.items()):
            return None
        row = {"Gender": data["gender"].capitalize(), "Age": data["age_month"],
               "Birth Weight": data["birth_weight_kg"], "Birth Length": data["birth_length_cm"],
               "Body Weight": data["weight_kg"], "Body Length": data["height_cm"], "Breastfeeding": "No"}
        return pd.DataFrame([row], columns=FEATURE_COLUMNS)

    def predict(self, data):
        if not self.enabled:
            return None, "experimental_model_disabled"
        features = self.to_features(data)
        if features is None:
            return None, "outside_training_support"
        if not self.model_path.is_file():
            return None, "model_not_available"
        bundle = _load_bundle(str(self.model_path))
        if not isinstance(bundle, dict) or list(bundle.get("feature_columns", [])) != FEATURE_COLUMNS:
            raise ValueError("Incompatible model artifact")
        pipeline = bundle["pipeline"]
        raw = int(pipeline.predict(features)[0])
        mapping = bundle["target_mapping"]
        label = mapping.get(raw, mapping.get(str(raw)))
        if label not in ("Yes", "No"):
            raise ValueError("Unexpected target label")
        # Binary dataset classification is not a WHO severity level.
        return {"class_label": label, "raw_class": raw, "model_name": str(bundle["model_name"]),
                "experimental": True}, "experimental_prediction"
