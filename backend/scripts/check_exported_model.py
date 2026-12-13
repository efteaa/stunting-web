"""Smoke-test the actual trusted artifact produced by the validation workflow."""
import os
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from fastapi import FastAPI
from fastapi.testclient import TestClient
from app.controllers.screening_controller import ScreeningController
from app.services.screening_service import ScreeningService
from app.services.ml_model_service import MLModelService

path=Path(__file__).resolve().parents[1]/"experiment_output"/"stunting_model.joblib"
app=FastAPI()
app.include_router(ScreeningController(ScreeningService(MLModelService(path,enabled=True))).router)
client=TestClient(app)
data=dict(age_month=12,gender="female",height_cm=68.0,weight_kg=7.0,
          birth_weight_kg=2.8,birth_length_cm=49,breastfeeding="no")
response=client.post("/predict",json=data)
assert response.status_code==200,response.text
result=response.json()
assert result["ml_status"]=="experimental_prediction"
assert result["ml_prediction"]["class_label"] in ("Yes","No")
assert result["risk_level"]==result["who_screening"]["risk_level"]
assert result["saved"] is False
outside=client.post("/predict",json={**data,"breastfeeding":"yes"}).json()
assert outside["ml_status"]=="outside_training_support" and outside["ml_prediction"] is None
print("Exported model API smoke test passed:",result["ml_prediction"]["model_name"],result["ml_prediction"]["class_label"])
