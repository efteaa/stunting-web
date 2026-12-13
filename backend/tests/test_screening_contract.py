from fastapi import FastAPI
from fastapi.testclient import TestClient
from app.controllers.screening_controller import ScreeningController
from app.services.ml_model_service import MLModelService, FEATURE_COLUMNS
from app.services.screening_service import ScreeningService
from app.schemas import ScreeningInput
import joblib
from uuid import uuid4

class ExamplePipeline:
    def predict(self, x):
        assert list(x.columns) == FEATURE_COLUMNS
        return [1]

def payload(**kw):
    return dict(age_month=12, gender="female", height_cm=68.0, weight_kg=7.0,
                birth_weight_kg=2.8, birth_length_cm=49, breastfeeding="no", **kw)

def test_joblib_dict_contract(tmp_path):
    path = tmp_path / "test.joblib"
    joblib.dump(dict(pipeline=ExamplePipeline(), feature_columns=FEATURE_COLUMNS,
                     target_mapping={0:"No",1:"Yes"}, model_name="fixture"), path)
    svc = ScreeningService(MLModelService(path, enabled=True))
    result = svc.classify(ScreeningInput(**payload()))
    assert result["ml_prediction"]["class_label"] == "Yes"
    assert result["risk_level"] == result["who_screening"]["risk_level"]
    assert result["saved"] is False

def test_no_extrapolation(tmp_path):
    service = MLModelService(tmp_path / "missing.joblib", enabled=True)
    data = payload()
    data["breastfeeding"] = "yes"
    assert service.predict(data) == (None, "outside_training_support")

class FakeRepository:
    def __init__(self):
        self.calls = 0
    def save(self, token, payload, result):
        assert token == "test-token"
        assert payload.child_id is not None
        self.calls += 1
        return "saved-id"

def test_guest_never_persists_and_authenticated_calls_repository():
    repo = FakeRepository()
    app = FastAPI()
    app.include_router(ScreeningController(ScreeningService(MLModelService(enabled=False)), repo).router)
    client = TestClient(app)
    guest = client.post("/predict", json=payload())
    assert guest.status_code == 200 and not guest.json()["saved"] and repo.calls == 0
    private = payload(child_id=str(uuid4()))
    assert client.post("/predict", json=private).status_code == 401
    res = client.post("/predict", json=private, headers={"Authorization":"Bearer test-token"})
    assert res.status_code == 200 and res.json()["saved"] and repo.calls == 1

def test_missing_model_is_explicit(tmp_path):
    service = MLModelService(tmp_path / "absent.joblib", enabled=True)
    assert service.predict(payload()) == (None, "model_not_available")
