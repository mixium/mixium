import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function getSessionUser(): Promise<User | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

export function getDisplayName(user: User | null): string | null {
  if (!user) return null;
  const meta = user.user_metadata as { full_name?: string } | undefined;
  const name = meta?.full_name?.trim();
  if (name) return name;
  return user.email?.split("@")[0] ?? "Usuário";
}
