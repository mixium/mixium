from __future__ import annotations

from typing import Any

from fastapi import APIRouter, HTTPException
from fastapi.encoders import jsonable_encoder
from pydantic import BaseModel, ConfigDict, ValidationError

from app.db import save_calculation
from app.modules.base import field_schema
from app.modules.registry import MODULES

router = APIRouter(tags=["módulos"])


class CalculationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    entradas: dict[str, Any]


@router.get("/modulos")
def list_modules():
    return [
        {"id": module.id, "nome": module.nome, "descricao": module.descricao}
        for module in MODULES.values()
    ]


@router.get("/modulos/{module_id}/schema")
def module_schema(module_id: str):
    module = MODULES.get(module_id)
    if not module:
        raise HTTPException(status_code=404, detail="Módulo não encontrado.")
    return {
        "id": module.id,
        "nome": module.nome,
        "descricao": module.descricao,
        "entradas": field_schema(module.InputModel, module.entradas),
        "saidas": field_schema(module.OutputModel, module.saidas),
    }


@router.post("/modulos/{module_id}/calcular")
def calculate(module_id: str, payload: CalculationRequest):
    module = MODULES.get(module_id)
    if not module:
        raise HTTPException(status_code=404, detail="Módulo não encontrado.")

    try:
        inputs = module.InputModel.model_validate(payload.entradas)
    except ValidationError as error:
        raise HTTPException(status_code=422, detail=jsonable_encoder(error.errors())) from error

    try:
        outputs = module.OutputModel.model_validate(module.calcular(inputs))
    except ValidationError as error:
        raise HTTPException(status_code=500, detail=jsonable_encoder(error.errors())) from error

    calculation_id = save_calculation(
        module_id=module.id,
        inputs=inputs.model_dump(mode="json"),
        outputs=outputs.model_dump(mode="json"),
    )
    return {"calculo_id": calculation_id, "saidas": outputs.model_dump(mode="json")}
