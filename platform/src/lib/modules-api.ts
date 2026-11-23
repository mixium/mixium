export const MODULES_API_URL =
  process.env.NEXT_PUBLIC_MODULES_API_URL ?? "http://localhost:8000";

export interface ModuleSummary {
  id: string;
  nome: string;
  descricao: string;
}

export interface ModuleField {
  nome: string;
  rotulo?: string | null;
  tipo: "number" | "integer" | "string" | "boolean";
  unidade?: string | null;
  minimo?: number | null;
  maximo?: number | null;
  obrigatorio: boolean;
}

export interface ModuleSchema extends ModuleSummary {
  entradas: ModuleField[];
  saidas: ModuleField[];
}

export interface CalculationResponse {
  calculo_id: number;
  saidas: Record<string, number | string | boolean | null>;
}

export function apiErrorMessage(payload: unknown): string {
  if (typeof payload === "object" && payload !== null && "detail" in payload) {
    const detail = (payload as { detail: unknown }).detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      return detail.map((item) => {
        if (typeof item === "object" && item !== null && "msg" in item) {
          return String((item as { msg: unknown }).msg);
        }
        return String(item);
      }).join(" ");
    }
  }
  return "A API de módulos não respondeu corretamente.";
}
