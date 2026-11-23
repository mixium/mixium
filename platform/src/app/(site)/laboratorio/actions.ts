"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getLabClient, MATERIAL_TYPES, EMISSION_SCOPES, SPECIMEN_DIAMETERS } from "@/lib/data/concrete";
import { TABLES } from "@/lib/tables";

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function optionalText(formData: FormData, key: string): string | null {
  return text(formData, key) || null;
}

function numberValue(value: string): number | null {
  if (!value) return null;
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function integerValue(value: string): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function fail(path: string, reason = "validacao"): never {
  redirect(`${path}?erro=${reason}`);
}

function succeed(path: string): never {
  revalidatePath("/laboratorio");
  redirect(`${path}?salvo=1`);
}

export async function createMaterialAction(formData: FormData) {
  const path = "/laboratorio/materiais";
  const name = text(formData, "NomeComercial");
  const materialType = text(formData, "tipo_material");
  const specificMass = numberValue(text(formData, "MassaEspecifica_g_cm3"));
  if (!name || name.length > 100 || !MATERIAL_TYPES.includes(materialType as (typeof MATERIAL_TYPES)[number])) {
    fail(path);
  }
  if (text(formData, "MassaEspecifica_g_cm3") && (specificMass === null || specificMass <= 0)) {
    fail(path);
  }

  const db = await getLabClient();
  const { error } = await db.from(TABLES.enrico.materials).insert({
    NomeComercial: name,
    MarcaComercial: optionalText(formData, "MarcaComercial"),
    MassaEspecifica_g_cm3: specificMass,
    tipo_material: materialType,
  });
  if (error) fail(path, "salvar");
  succeed(path);
}

export async function createEmissionFactorAction(formData: FormData) {
  const path = "/laboratorio/fatores-emissao";
  const materialId = integerValue(text(formData, "id_MaterialEspecie"));
  const valueText = text(formData, "Valor_FatorEmissao");
  const value = numberValue(valueText);
  const yearText = text(formData, "AnoReferencia");
  const year = integerValue(yearText);
  const scope = text(formData, "Escopo");
  if (
    !materialId ||
    !valueText || value === null || value < 0 ||
    !EMISSION_SCOPES.includes(scope as (typeof EMISSION_SCOPES)[number]) ||
    (yearText && (!year || year < 1900 || year > 2100))
  ) fail(path);

  const db = await getLabClient();
  const { error } = await db.from(TABLES.enrico.emissionFactors).insert({
    id_MaterialEspecie: materialId,
    Valor_FatorEmissao: value,
    Unidade: optionalText(formData, "Unidade"),
    Escopo: scope,
    Fonte: optionalText(formData, "Fonte"),
    AnoReferencia: year,
    NormaReferencia: optionalText(formData, "NormaReferencia"),
    Observacao: optionalText(formData, "Observacao"),
  });
  if (error) fail(path, "salvar");
  succeed(path);
}

export async function createMixAction(formData: FormData) {
  const path = "/laboratorio/tracos";
  const name = text(formData, "Nome");
  const cementText = text(formData, "ConsumoCimento_kg_m3");
  const cement = numberValue(cementText);
  const fieldValues = [
    ["fckest28_MPa", "p_fck"],
    ["SlumpAlvo_cm", "p_target_slump"],
    ["ConsumoCimento_kg_m3", "p_cement_consumption"],
    ["massaespecifica_real_kg_m3", "p_specific_mass"],
  ] as const;
  const parsed: Record<string, number | null> = {};
  for (const [field] of fieldValues) {
    const raw = text(formData, field);
    parsed[field] = numberValue(raw);
    if (raw && parsed[field] === null) fail(path);
  }
  if (
    !name || name.length > 100 ||
    !cementText || cement === null || cement <= 0
  ) fail(path);

  const materialIds = formData.getAll("materialId").map((value) => String(value).trim());
  const quantities = formData.getAll("quantity").map((value) => String(value).trim());
  const materials = materialIds
    .map((materialId, index) => ({
      material_id: integerValue(materialId),
      quantity: numberValue(quantities[index] ?? ""),
    }))
    .filter((entry) => entry.material_id !== null || entry.quantity !== null);
  if (
    materials.length === 0 ||
    materials.some((entry) => !entry.material_id || entry.quantity === null || entry.quantity <= 0) ||
    new Set(materials.map((entry) => entry.material_id)).size !== materials.length
  ) fail(path);

  const db = await getLabClient();
  const { error } = await db.rpc(TABLES.enrico.createMix, {
    p_name: name,
    p_concrete_type: optionalText(formData, "TipoConcreto"),
    p_color: optionalText(formData, "Cor") ?? "Cinza",
    p_fck: parsed.fckest28_MPa,
    p_target_slump: parsed.SlumpAlvo_cm,
    p_cement_consumption: cement,
    p_specific_mass: parsed.massaespecifica_real_kg_m3,
    p_materials: materials,
  });
  if (error) fail(path, "salvar");
  succeed(path);
}

export async function createProductionAction(formData: FormData) {
  const path = "/laboratorio/producoes";
  const mixId = integerValue(text(formData, "id_Traco"));
  const productionDay = text(formData, "DataProducao");
  if (!mixId || !/^\d{4}-\d{2}-\d{2}$/.test(productionDay)) fail(path);
  const productionDate = new Date(`${productionDay}T12:00:00.000Z`);

  const optionalNumbers = [
    "SlumpProducao_cm",
    "fcm28_MPa",
    "Massa_especifica_fresca_kg_m3",
  ] as const;
  const values: Record<(typeof optionalNumbers)[number], number | null> = {
    SlumpProducao_cm: null,
    fcm28_MPa: null,
    Massa_especifica_fresca_kg_m3: null,
  };
  for (const field of optionalNumbers) {
    const raw = text(formData, field);
    const parsed = numberValue(raw);
    if (raw && parsed === null) fail(path);
    values[field] = parsed;
  }

  const db = await getLabClient();
  const { error } = await db.from(TABLES.enrico.productions).insert({
    id_Traco: mixId,
    DataProducao: productionDate.toISOString(),
    ...values,
  });
  if (error) fail(path, "salvar");
  succeed(path);
}

export async function createStrengthSampleAction(formData: FormData) {
  const path = "/laboratorio/amostras";
  const productionId = integerValue(text(formData, "id_Concreto"));
  const testDate = text(formData, "DataRompimento");
  const age = integerValue(text(formData, "Idade_dias"));
  const strengthText = text(formData, "resistencia_compressao_mpa");
  const strength = numberValue(strengthText);
  const diameter = text(formData, "diametro_corpodeprova_cm");
  const massText = text(formData, "massa_corpodeprova_g");
  const mass = numberValue(massText);
  const numberText = text(formData, "numero_corpodeprova");
  const specimenNumber = integerValue(numberText);
  const curing = formData.getAll("tipo_cura").map(String).filter((value) => ["umida", "termica"].includes(value));
  if (
    !productionId || !testDate || !age || age < 1 ||
    !strengthText || strength === null || strength <= 0 ||
    !SPECIMEN_DIAMETERS.includes(diameter as (typeof SPECIMEN_DIAMETERS)[number]) ||
    !massText || mass === null || mass <= 0 ||
    (numberText && (!specimenNumber || specimenNumber < 1)) ||
    curing.length === 0
  ) fail(path);

  const db = await getLabClient();
  const { error } = await db.from(TABLES.enrico.strengthSamples).insert({
    id_Concreto: productionId,
    ...(specimenNumber ? { numero_corpodeprova: specimenNumber } : {}),
    DataRompimento: testDate,
    Idade_dias: age,
    resistencia_compressao_mpa: strength,
    tipo_cura: curing,
    diametro_corpodeprova_cm: diameter,
    massa_corpodeprova_g: mass,
  });
  if (error) fail(path, "salvar");
  succeed(path);
}

export async function deleteEmissionFactorAction(formData: FormData) {
  const id = integerValue(text(formData, "id"));
  if (!id) fail("/laboratorio/fatores-emissao");
  const db = await getLabClient();
  const { error } = await db.from(TABLES.enrico.emissionFactors).delete().eq("id_FatorEmissao", id);
  if (error) fail("/laboratorio/fatores-emissao", "salvar");
  revalidatePath("/laboratorio");
  redirect("/laboratorio/fatores-emissao?removido=1");
}

export async function deleteStrengthSampleAction(formData: FormData) {
  const id = integerValue(text(formData, "id"));
  if (!id) fail("/laboratorio/amostras");
  const db = await getLabClient();
  const { error } = await db
    .from(TABLES.enrico.strengthSamples)
    .delete()
    .eq("id_ConcretoAmostraResistencia", id);
  if (error) fail("/laboratorio/amostras", "salvar");
  revalidatePath("/laboratorio");
  redirect("/laboratorio/amostras?removido=1");
}
