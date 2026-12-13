import os
import httpx
from fastapi import HTTPException

class ScreeningRepository:
    def __init__(self):
        self.url = os.getenv("SUPABASE_URL", "").rstrip("/")
        self.anon = os.getenv("SUPABASE_ANON_KEY", "")
        self.service = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")

    def save(self, token, payload, result):
        if not all((self.url, self.anon, self.service)):
            raise HTTPException(503, "Database belum dikonfigurasi")
        if payload.child_id is None:
            raise HTTPException(422, "Pilih profil anak sebelum menyimpan hasil")
        try:
            with httpx.Client(timeout=15) as client:
                auth = client.get(self.url + "/auth/v1/user",
                    headers={"apikey": self.anon, "Authorization": "Bearer " + token})
                if auth.status_code != 200:
                    raise HTTPException(401, "Sesi pengguna tidak valid")
                user_id = auth.json()["id"]
                response = client.post(self.url + "/rest/v1/rpc/save_screening_result",
                    headers={"apikey": self.service, "Authorization": "Bearer " + self.service},
                    json={"p_user_id": user_id, "p_child_id": str(payload.child_id),
                          "p_input": payload.model_dump(mode="json"), "p_result": result})
                if response.status_code >= 400:
                    # No database details, tokens or child identifiers in client-facing errors.
                    raise HTTPException(403 if response.status_code == 403 else 502,
                                        "Hasil tidak dapat disimpan. Periksa profil anak dan coba kembali.")
                return response.json()
        except httpx.RequestError:
            raise HTTPException(503, "Layanan penyimpanan tidak tersedia")
