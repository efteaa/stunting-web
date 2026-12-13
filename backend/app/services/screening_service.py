import uuid
from .ml_model_service import MLModelService
from ..who_hfa import classify_who_hfa

DISCLAIMER = ("Hasil merupakan screening awal dan media edukasi, bukan diagnosis medis. "
              "Konfirmasi pertumbuhan anak melalui tenaga kesehatan.")

class ScreeningService:
    def __init__(self, model_service=None):
        self.model_service = model_service or MLModelService()

    def classify(self, payload):
        who = classify_who_hfa(payload.age_month, payload.gender, payload.height_cm)
        ml, status = self.model_service.predict(payload.model_dump())
        risk = who["risk_level"]
        recommendation = {
            "high": "Konsultasikan hasil pengukuran ke tenaga kesehatan sesegera mungkin.",
            "medium": "Lakukan pengukuran ulang dan konsultasikan hasil ke tenaga kesehatan.",
            "low": "Lanjutkan pemantauan pertumbuhan rutin. Berat badan rendah tidak otomatis berarti stunting."
        }[risk]
        return {"screening_id": str(uuid.uuid4()), "risk_level": risk,
                "growth_status": who["growth_status"], "who_screening": who,
                "ml_prediction": ml, "ml_status": status,
                "recommendation": recommendation, "disclaimer": DISCLAIMER, "saved": False}
