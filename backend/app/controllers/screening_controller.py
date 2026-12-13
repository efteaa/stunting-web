from fastapi import APIRouter, HTTPException, Header
from ..schemas import ScreeningInput, PredictionOutput
from ..services.screening_service import ScreeningService
from ..repositories.screening_repository import ScreeningRepository

class ScreeningController:
    def __init__(self, service=None, repository=None):
        self.service = service or ScreeningService()
        self.repository = repository or ScreeningRepository()
        self.router = APIRouter()
        self.router.add_api_route("/predict", self.predict, methods=["POST"], response_model=PredictionOutput)

    def predict(self, payload: ScreeningInput, authorization: str | None = Header(default=None)):
        if authorization and not authorization.startswith("Bearer "):
            raise HTTPException(401, "Sesi pengguna tidak valid")
        if payload.child_id is not None and not authorization:
            raise HTTPException(401, "Login diperlukan untuk menggunakan profil anak")
        try:
            result = self.service.classify(payload)
        except (ValueError, KeyError, TypeError, AttributeError, OSError):
            raise HTTPException(503, "Model belum dapat memproses data")
        if authorization:
            saved_id = self.repository.save(authorization.removeprefix("Bearer "), payload, result)
            result["screening_id"] = str(saved_id)
            result["saved"] = True
        return result
