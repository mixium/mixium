import { createClient } from "@/lib/supabase/server";
import { TABLES } from "@/lib/tables";
import type { Profile } from "@/lib/types";

export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLES.profiles)
    .select("id, full_name, role, institution, bio, linkedin_url, lattes_url")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) return null;
  return data as Profile;
}
