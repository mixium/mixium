from __future__ import annotations

import os

from fastapi import HTTPException
from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import Session, sessionmaker


def _database_url() -> str | None:
    url = os.getenv("DATABASE_URL")
    if not url:
        return None
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url.removeprefix("postgres://")
    if url.startswith("postgresql://"):
        return "postgresql+psycopg://" + url.removeprefix("postgresql://")
    return url


def get_engine() -> Engine:
    url = _database_url()
    if not url:
        raise HTTPException(status_code=503, detail="DATABASE_URL não configurada na API.")
    return create_engine(url, pool_pre_ping=True)


def save_calculation(module_id: str, inputs: dict, outputs: dict) -> int:
    from app.models import Calculation

    engine = get_engine()
    SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)
    try:
        with SessionLocal() as session:
            calculation = Calculation(
                module_id=module_id,
                inputs_json=inputs,
                outputs_json=outputs,
            )
            session.add(calculation)
            session.commit()
            session.refresh(calculation)
            return calculation.id
    finally:
        engine.dispose()
