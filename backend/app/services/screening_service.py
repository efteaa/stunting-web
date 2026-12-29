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
        # Model menentukan stunting atau tidak. Ambang WHO -3 SD membedakan sedang dan tinggi.
        # Tanpa model, kategori memakai acuan WHO dan ml_status menjelaskan alasannya.
        if ml is None:
            risk = who["risk_level"]
        elif ml["class_label"] == "No":
            risk = "low"
        else:
            risk = "high" if who["risk_level"] == "high" else "medium"
        recommendation = {
            "high": "Konsultasikan hasil pengukuran ke tenaga kesehatan sesegera mungkin.",
            "medium": "Lakukan pengukuran ulang dan konsultasikan hasil ke tenaga kesehatan.",
            "low": "Lanjutkan pemantauan pertumbuhan rutin. Berat badan rendah tidak otomatis berarti stunting."
        }[risk]
        # Model dan WHO dapat berbeda, terutama di dekat ambang -2 SD.
        if ml is not None and (risk == "low") != (who["risk_level"] == "low"):
            recommendation = ("Hasil model berbeda dengan acuan WHO. Lakukan pengukuran ulang "
                              "dan konsultasikan hasil ke tenaga kesehatan.")
        return {"screening_id": str(uuid.uuid4()), "risk_level": risk,
                "growth_status": who["growth_status"], "who_screening": who,
                "ml_prediction": ml, "ml_status": status,
                "recommendation": recommendation, "disclaimer": DISCLAIMER, "saved": False}
