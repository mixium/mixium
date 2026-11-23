import { createClient } from "@/lib/supabase/server";
import { TABLES } from "@/lib/tables";

export type LabClient = NonNullable<Awaited<ReturnType<typeof createClient>>>;

export const MATERIAL_TYPES = [
  "SilicaAtiva",
  "Metacaulim",
  "MATPOZ",
  "Cimento",
  "Agua",
  "AgregadoMiudo",
  "AgregadoGraudo",
  "Aditivos",
  "fibra_aco",
  "outros",
] as const;

export const EMISSION_SCOPES = [
  "berço_ao_portao",
  "portao_ao_portao",
  "berço_ao_fim_de_vida",
  "berço_ao_berço",
] as const;

export const SPECIMEN_DIAMETERS = ["5", "10"] as const;

export const MATERIAL_TYPE_LABELS: Record<(typeof MATERIAL_TYPES)[number], string> = {
  SilicaAtiva: "Sílica ativa",
  Metacaulim: "Metacaulim",
  MATPOZ: "Material pozolânico",
  Cimento: "Cimento",
  Agua: "Água",
  AgregadoMiudo: "Agregado miúdo",
  AgregadoGraudo: "Agregado graúdo",
  Aditivos: "Aditivo",
  fibra_aco: "Fibra de aço",
  outros: "Outros",
};

export const EMISSION_SCOPE_LABELS: Record<(typeof EMISSION_SCOPES)[number], string> = {
  "berço_ao_portao": "Berço ao portão",
  "portao_ao_portao": "Portão ao portão",
  "berço_ao_fim_de_vida": "Berço ao fim de vida",
  "berço_ao_berço": "Berço ao berço",
};

export interface ConcreteMaterial {
  id_MaterialEspecie: number;
  NomeComercial: string;
  MarcaComercial: string | null;
  MassaEspecifica_g_cm3: number | string | null;
  tipo_material: (typeof MATERIAL_TYPES)[number] | null;
}

export interface EmissionFactor {
  id_FatorEmissao: number;
  id_MaterialEspecie: number | null;
  Valor_FatorEmissao: number | string | null;
  Unidade: string | null;
  Escopo: (typeof EMISSION_SCOPES)[number] | null;
  Fonte: string | null;
  AnoReferencia: number | null;
  NormaReferencia: string | null;
  Observacao: string | null;
}

export interface ConcreteMix {
  id_Traco: number;
  Nome: string | null;
  TipoConcreto: string | null;
  Cor: string | null;
  fckest28_MPa: number | string | null;
  SlumpAlvo_cm: number | string | null;
  ConsumoCimento_kg_m3: number | string | null;
  massaespecifica_real_kg_m3: number | string | null;
}

export interface MixMaterial {
  id_Traco: number;
  id_MaterialEspecie: number;
  Quantidade_unitaria: number | string | null;
}

export interface ConcreteProduction {
  id_Concreto: number;
  id_Traco: number | null;
  DataProducao: string;
  SlumpProducao_cm: number | string | null;
  fcm28_MPa: number | string | null;
  Massa_especifica_fresca_kg_m3: number | string | null;
}

export interface StrengthSample {
  id_ConcretoAmostraResistencia: number;
  id_Concreto: number | null;
  numero_corpodeprova: number;
  DataRompimento: string | null;
  Idade_dias: number | null;
  resistencia_compressao_mpa: number | string | null;
  tipo_cura: string[] | null;
  diametro_corpodeprova_cm: string | null;
  massa_corpodeprova_g: number | string | null;
}

function unwrapRows<T>(result: { data: unknown; error: { message: string } | null }): T[] {
  if (result.error) throw new Error(`Falha ao acessar o banco técnico: ${result.error.message}`);
  return (result.data ?? []) as T[];
}

function unwrapOne<T>(result: { data: unknown; error: { message: string } | null }): T | null {
  if (result.error) throw new Error(`Falha ao acessar o banco técnico: ${result.error.message}`);
  return (result.data ?? null) as T | null;
}

export async function getLabClient(): Promise<LabClient> {
  const supabase = await createClient();
  if (!supabase) {
    throw new Error("Configure as variáveis do Supabase para abrir a ferramenta de concreto.");
  }
  return supabase;
}

export async function listConcreteMaterials(db: LabClient): Promise<ConcreteMaterial[]> {
  return unwrapRows<ConcreteMaterial>(
    await db.from(TABLES.enrico.materials).select("*").order("NomeComercial"),
  );
}

export async function listEmissionFactors(db: LabClient): Promise<EmissionFactor[]> {
  return unwrapRows<EmissionFactor>(
    await db
      .from(TABLES.enrico.emissionFactors)
      .select("*")
      .order("AnoReferencia", { ascending: false, nullsFirst: false }),
  );
}

export async function listConcreteMixes(db: LabClient): Promise<ConcreteMix[]> {
  return unwrapRows<ConcreteMix>(
    await db.from(TABLES.enrico.mixes).select("*").order("Nome"),
  );
}

export async function listMixMaterials(db: LabClient): Promise<MixMaterial[]> {
  return unwrapRows<MixMaterial>(await db.from(TABLES.enrico.mixMaterials).select("*"));
}

export async function listConcreteProductions(db: LabClient): Promise<ConcreteProduction[]> {
  return unwrapRows<ConcreteProduction>(
    await db
      .from(TABLES.enrico.productions)
      .select("*")
      .order("DataProducao", { ascending: false }),
  );
}

export async function listStrengthSamples(db: LabClient): Promise<StrengthSample[]> {
  return unwrapRows<StrengthSample>(
    await db
      .from(TABLES.enrico.strengthSamples)
      .select("*")
      .order("DataRompimento", { ascending: false, nullsFirst: false }),
  );
}

export async function getConcreteMix(db: LabClient, id: number): Promise<ConcreteMix | null> {
  return unwrapOne<ConcreteMix>(
    await db.from(TABLES.enrico.mixes).select("*").eq("id_Traco", id).maybeSingle(),
  );
}

export function numeric(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatLabNumber(
  value: number | string | null | undefined,
  maximumFractionDigits = 2,
): string {
  const parsed = numeric(value);
  if (parsed === null) return "—";
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits }).format(parsed);
}

export function formatLabDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00.000Z` : value);
  if (Number.isNaN(date.valueOf())) return "—";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(date);
}
