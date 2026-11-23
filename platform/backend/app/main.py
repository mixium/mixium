from __future__ import annotations

import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.modules import router as modules_router

load_dotenv()
app = FastAPI(title="Mixium — API de módulos", version="0.1.0")

origins = [
    origin.strip()
    for origin in os.getenv("MIXIUM_WEB_ORIGINS", "http://localhost:3000").split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
app.include_router(modules_router)


@app.get("/health")
def health():
    return {"status": "ok"}
