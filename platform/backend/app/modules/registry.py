from app.modules.base import CalculationModule
from app.modules.ipt_epusp import ipt_epusp


MODULES: dict[str, CalculationModule] = {
    ipt_epusp.id: ipt_epusp,
}
