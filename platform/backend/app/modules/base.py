from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Literal, Type

from pydantic import BaseModel


FieldType = Literal["number", "integer", "string", "boolean"]


class FieldDefinition(BaseModel):
    nome: str
    rotulo: str | None = None
    tipo: FieldType
    unidade: str | None = None
    minimo: float | None = None
    maximo: float | None = None
    obrigatorio: bool


@dataclass(frozen=True)
class CalculationModule:
    id: str
    nome: str
    descricao: str
    entradas: list[FieldDefinition]
    saidas: list[FieldDefinition]
    InputModel: Type[BaseModel]
    OutputModel: Type[BaseModel]
    calcular: Any


def field_schema(model: type[BaseModel], fields: list[FieldDefinition]) -> list[dict[str, Any]]:
    """Combine the public field contract with Pydantic's validation schema."""
    schema = model.model_json_schema()
    properties = schema.get("properties", {})
    required_names = set(schema.get("required", []))
    result = []
    for field in fields:
        item = field.model_dump()
        validation = properties.get(field.nome, {})
        item["minimo"] = validation.get("minimum", validation.get("exclusiveMinimum", item["minimo"]))
        item["maximo"] = validation.get("maximum", validation.get("exclusiveMaximum", item["maximo"]))
        item["obrigatorio"] = field.nome in required_names
        result.append(item)
    return result
