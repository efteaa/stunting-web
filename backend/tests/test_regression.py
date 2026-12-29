from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.who_hfa import WHO_HFA, classify_who_hfa

client = TestClient(app)
BASE = {"age_month": 12, "gender": "female", "height_cm": 68.0, "weight_kg": 7.0, "breastfeeding": "still"}


@pytest.mark.parametrize("height,weight", [(68.91, 7.0), (68.9, 7.001)])
def test_input_precision_matches_database(height, weight):
    response = client.post("/predict", json={**BASE, "height_cm": height, "weight_kg": weight})
    assert response.status_code == 422


def test_empty_bearer_token_rejected():
    assert client.post("/predict", json=BASE, headers={"Authorization": "Bearer "}).status_code == 401


def test_account_request_needs_child_profile():
    assert client.post("/predict", json=BASE, headers={"Authorization": "Bearer example"}).status_code == 422


def test_guest_cannot_submit_profile_id():
    assert client.post("/predict", json={**BASE, "child_id": str(uuid4())}).status_code == 401


@pytest.mark.parametrize("gender", ["female", "male"])
def test_who_cutoff_boundaries(gender):
    assert set(WHO_HFA[gender]) == set(range(61))
    for month, reference in WHO_HFA[gender].items():
        sd3 = reference["minus_3_sd_cm"]
        sd2 = reference["minus_2_sd_cm"]
        assert sd3 < sd2 < reference["median_cm"]
        assert classify_who_hfa(month, gender, sd3 - 0.1)["risk_level"] == "high"
        assert classify_who_hfa(month, gender, sd3)["risk_level"] == "medium"
        assert classify_who_hfa(month, gender, sd2)["risk_level"] == "low"


def test_measurement_method_changes_at_24_months():
    assert classify_who_hfa(23, "female", 79.2)["measurement_basis"] == "length-for-age"
    assert classify_who_hfa(24, "female", 79.3)["measurement_basis"] == "height-for-age"
