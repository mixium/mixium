import { createClient } from "@/lib/supabase/server";
import { TABLES } from "@/lib/tables";
import type { Tool } from "@/lib/types";

const COLUMNS =
  "id, slug, name, summary, description, category, embed_url, embed_mode, status, is_featured, owner_id";

export async function listPublishedTools(limit?: number): Promise<Tool[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  let query = supabase
    .from(TABLES.tools)
    .select(COLUMNS)
    .eq("status", "published")
    .order("is_featured", { ascending: false })
    .order("name", { ascending: true });

  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error || !data) return [];
  return data as Tool[];
}

export async function getPublishedToolBySlug(slug: string): Promise<Tool | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLES.tools)
    .select(COLUMNS)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !data) return null;
  return data as Tool;
}

export async function listOwnTools(userId: string): Promise<Tool[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from(TABLES.tools)
    .select(COLUMNS)
    .eq("owner_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as Tool[];
}
