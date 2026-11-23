"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { TABLES } from "@/lib/tables";
import { SELECTABLE_ROLES, type UserRole } from "@/lib/types";

export type ProfileFormState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
} | null;

function text(form: FormData, key: string): string {
  return String(form.get(key) ?? "").trim();
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function updateProfile(
  _previous: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, message: "O banco de dados ainda não foi configurado." };

  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return { ok: false, message: "Sua sessão expirou. Entre novamente." };

  const fullName = text(formData, "full_name");
  const institution = text(formData, "institution");
  const bio = text(formData, "bio");
  const linkedin = text(formData, "linkedin_url");
  const lattes = text(formData, "lattes_url");
  const requestedRole = text(formData, "role") as UserRole;

  const fieldErrors: Record<string, string> = {};
  if (!fullName) fieldErrors.full_name = "Informe seu nome completo.";
  else if (fullName.length > 120) fieldErrors.full_name = "Use até 120 caracteres.";
  if (institution.length > 160) fieldErrors.institution = "Use até 160 caracteres.";
  if (bio.length > 600) fieldErrors.bio = "Use até 600 caracteres.";
  if (linkedin && !isHttpUrl(linkedin)) fieldErrors.linkedin_url = "Informe um link começando com https://.";
  if (lattes && !isHttpUrl(lattes)) fieldErrors.lattes_url = "Informe um link começando com http:// ou https://.";

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: "Revise os campos destacados.", fieldErrors };
  }

  // Administradores mantêm o próprio nível: o formulário nunca altera "admin".
  const { data: current } = await supabase
    .from(TABLES.profiles)
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const payload: Record<string, unknown> = {
    id: user.id,
    full_name: fullName,
    institution: institution || null,
    bio: bio || null,
    linkedin_url: linkedin || null,
    lattes_url: lattes || null,
  };

  if (current?.role !== "admin" && (SELECTABLE_ROLES as string[]).includes(requestedRole)) {
    payload.role = requestedRole;
  }

  const { error } = await supabase.from(TABLES.profiles).upsert(payload, { onConflict: "id" });

  if (error) {
    return { ok: false, message: "Não foi possível salvar agora. Tente novamente em instantes." };
  }

  revalidatePath("/perfil");
  revalidatePath("/painel");
  return { ok: true, message: "Perfil atualizado." };
}
