import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .controllers.screening_controller import ScreeningController

app = FastAPI(title="StuntAware API", version="1.1.0")
app.add_middleware(CORSMiddleware,
    allow_origins=[origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",") if origin.strip()],
    allow_credentials=True, allow_methods=["GET", "POST"], allow_headers=["Authorization", "Content-Type"])
app.include_router(ScreeningController().router)

@app.get("/health")
def health():
    return {"status": "ok"}
