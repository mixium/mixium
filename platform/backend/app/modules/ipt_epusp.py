from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.modules.base import CalculationModule, FieldDefinition


class IPTInputs(BaseModel):
    model_config = ConfigDict(extra="forbid")

    m: float = Field(ge=0.000001, le=15, description="Teor total de agregados por massa de cimento")
    teor_argamassa: float = Field(ge=30, le=90, description="Teor de argamassa em porcentagem")
    relacao_agua_cimento: float = Field(ge=0.15, le=1.5)
    massa_especifica_cimento: float = Field(ge=2.5, le=3.5)
    massa_especifica_areia: float = Field(ge=1.0, le=4.0)
    massa_especifica_brita: float = Field(ge=1.0, le=4.0)
    ar_aprisionado: float = Field(ge=0, le=100, description="Volume estimado de ar por m³")

    @model_validator(mode="after")
    def aggregate_ratios_must_be_nonnegative(self):
        alpha = self.teor_argamassa / 100
        areia = alpha * (1 + self.m) - 1
        brita = self.m - areia
        if areia < 0 or brita < 0:
            raise ValueError("m e teor de argamassa resultam em proporções negativas de agregados.")
        return self


class IPTOutputs(BaseModel):
    relacao_areia_cimento: float
    relacao_brita_cimento: float
    consumo_cimento_kg_m3: float
    consumo_agua_kg_m3: float
    consumo_areia_kg_m3: float
    consumo_brita_kg_m3: float
    traco_unitario: str


def calcular(entradas: IPTInputs) -> IPTOutputs:
    """Parametric IPT/EPUSP proportioning step.

    Uses alpha=(1+a)/(1+m) and C=(1000-ar)/(1/gamma_c+a/gamma_a+
    p/gamma_p+x), where densities are kg/dm³ and ar is dm³/m³.
    The user supplies experimentally determined m, alpha and water/cement ratio;
    this first version does not fit the empirical dosage diagram.
    """
    a = (entradas.teor_argamassa / 100) * (1 + entradas.m) - 1
    p = entradas.m - a
    volume_absoluto = (
        1 / entradas.massa_especifica_cimento
        + a / entradas.massa_especifica_areia
        + p / entradas.massa_especifica_brita
        + entradas.relacao_agua_cimento
    )
    cimento = (1000 - entradas.ar_aprisionado) / volume_absoluto
    agua = cimento * entradas.relacao_agua_cimento
    areia = cimento * a
    brita = cimento * p
    return IPTOutputs(
        relacao_areia_cimento=round(a, 4),
        relacao_brita_cimento=round(p, 4),
        consumo_cimento_kg_m3=round(cimento, 2),
        consumo_agua_kg_m3=round(agua, 2),
        consumo_areia_kg_m3=round(areia, 2),
        consumo_brita_kg_m3=round(brita, 2),
        traco_unitario=f"1 : {a:.3f} : {p:.3f} : {entradas.relacao_agua_cimento:.3f}",
    )


ipt_epusp = CalculationModule(
    id="ipt-epusp",
    nome="Dosagem IPT/EPUSP",
    descricao=(
        "Calcula o traço unitário e os consumos por m³ a partir de parâmetros "
        "experimentais informados. Esta versão não ajusta o diagrama de dosagem."
    ),
    InputModel=IPTInputs,
    OutputModel=IPTOutputs,
    calcular=calcular,
    entradas=[
        FieldDefinition(nome="m", rotulo="Teor total de agregados (m)", tipo="number", unidade="kg/kg", minimo=0.000001, maximo=15, obrigatorio=True),
        FieldDefinition(nome="teor_argamassa", rotulo="Teor de argamassa (α)", tipo="number", unidade="%", minimo=30, maximo=90, obrigatorio=True),
        FieldDefinition(nome="relacao_agua_cimento", rotulo="Relação água/cimento (a/c)", tipo="number", unidade="kg/kg", minimo=0.15, maximo=1.5, obrigatorio=True),
        FieldDefinition(nome="massa_especifica_cimento", rotulo="Massa específica do cimento", tipo="number", unidade="kg/dm³", minimo=2.5, maximo=3.5, obrigatorio=True),
        FieldDefinition(nome="massa_especifica_areia", rotulo="Massa específica da areia", tipo="number", unidade="kg/dm³", minimo=1, maximo=4, obrigatorio=True),
        FieldDefinition(nome="massa_especifica_brita", rotulo="Massa específica da brita", tipo="number", unidade="kg/dm³", minimo=1, maximo=4, obrigatorio=True),
        FieldDefinition(nome="ar_aprisionado", rotulo="Ar aprisionado estimado", tipo="number", unidade="dm³/m³", minimo=0, maximo=100, obrigatorio=True),
    ],
    saidas=[
        FieldDefinition(nome="relacao_areia_cimento", rotulo="Relação areia/cimento", tipo="number", unidade="kg/kg", obrigatorio=True),
        FieldDefinition(nome="relacao_brita_cimento", rotulo="Relação brita/cimento", tipo="number", unidade="kg/kg", obrigatorio=True),
        FieldDefinition(nome="consumo_cimento_kg_m3", rotulo="Consumo de cimento", tipo="number", unidade="kg/m³", obrigatorio=True),
        FieldDefinition(nome="consumo_agua_kg_m3", rotulo="Consumo de água", tipo="number", unidade="kg/m³", obrigatorio=True),
        FieldDefinition(nome="consumo_areia_kg_m3", rotulo="Consumo de areia", tipo="number", unidade="kg/m³", obrigatorio=True),
        FieldDefinition(nome="consumo_brita_kg_m3", rotulo="Consumo de brita", tipo="number", unidade="kg/m³", obrigatorio=True),
        FieldDefinition(nome="traco_unitario", rotulo="Traço unitário", tipo="string", obrigatorio=True),
    ],
)
