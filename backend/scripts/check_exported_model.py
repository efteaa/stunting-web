"""Smoke-test the exported DHS model through the API."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from fastapi import FastAPI
from fastapi.testclient import TestClient
from app.controllers.screening_controller import ScreeningController
from app.services.screening_service import ScreeningService
from app.services.ml_model_service import MLModelService

app=FastAPI()
app.include_router(ScreeningController(ScreeningService(MLModelService(enabled=True))).router)
client=TestClient(app)
for height,expected in [(74,"low"),(68,"medium"),(65,"high")]:
    data=dict(age_month=12,gender="female",height_cm=height,weight_kg=9,breastfeeding="still")
    response=client.post("/predict",json=data)
    assert response.status_code==200,response.text
    result=response.json()
    assert result["ml_status"]=="predicted",result["ml_status"]
    assert result["risk_level"]==expected,(height,result["risk_level"])
    print(f"{height} cm: {result['ml_prediction']['model_name']} {result['ml_prediction']['class_label']} -> {result['risk_level']}")
