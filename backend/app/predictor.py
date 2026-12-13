"""Compatibility import. New code uses MLModelService directly."""
from .services.ml_model_service import MLModelService

def predict_with_ml(payload):
    result, _ = MLModelService().predict(payload)
    return result
