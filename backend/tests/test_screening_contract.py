from fastapi import FastAPI
from fastapi.testclient import TestClient
from app.controllers.screening_controller import ScreeningController
from app.services.ml_model_service import MLModelService, FEATURE_COLUMNS
from app.services.screening_service import ScreeningService
from app.schemas import ScreeningInput
import joblib
from uuid import uuid4
import pytest

class ExamplePipeline:
    def __init__(self, value):
        self.value = value
    def predict(self, x):
        assert list(x.columns) == FEATURE_COLUMNS
        return [self.value]

def payload(**kw):
    return {**dict(age_month=12, gender="female", height_cm=68.0, weight_kg=7.0,
                   birth_weight_kg=2.8, birth_length_cm=49, breastfeeding="still"), **kw}

def service_with(tmp_path, value):
    path = tmp_path / "test.joblib"
    joblib.dump(dict(pipeline=ExamplePipeline(value), feature_columns=FEATURE_COLUMNS,
                     target_mapping={0:"No",1:"Yes"}, model_name="fixture"), path)
    return ScreeningService(MLModelService(path, enabled=True))

# Anak perempuan 12 bulan: -3 SD = 66,3 cm dan -2 SD = 68,9 cm.
@pytest.mark.parametrize("prediction,height,risk,differs", [
    (0, 74.0, "low", False), (1, 68.0, "medium", False), (1, 65.0, "high", False),
    (1, 74.0, "medium", True), (0, 68.0, "low", True)])
def test_model_decides_category(tmp_path, prediction, height, risk, differs):
    result = service_with(tmp_path, prediction).classify(ScreeningInput(**payload(height_cm=height)))
    assert result["ml_prediction"]["class_label"] == ("Yes" if prediction else "No")
    assert result["risk_level"] == risk
    assert ("berbeda dengan acuan WHO" in result["recommendation"]) is differs
    assert result["saved"] is False

@pytest.mark.parametrize("asi,expected", [("still", [1,0,0]), ("stopped", [0,1,0]), ("never", [0,0,1])])
def test_feature_mapping(asi, expected):
    row = MLModelService(enabled=True).to_features(payload(gender="male", breastfeeding=asi)).iloc[0].tolist()
    assert row == [12, 1, 68.0, 7.0, *expected]

def test_breastfeeding_is_required():
    data = payload()
    del data["breastfeeding"]
    with pytest.raises(ValueError):
        ScreeningInput(**data)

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
    result = ScreeningService(service).classify(ScreeningInput(**payload()))
    assert result["risk_level"] == result["who_screening"]["risk_level"]
