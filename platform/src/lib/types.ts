export type UserRole = "student" | "teacher" | "professional" | "admin";

export const ROLE_LABELS: Record<UserRole, string> = {
  student: "Estudante",
  teacher: "Docente",
  professional: "Profissional",
  admin: "Administrador",
};

/** Perfis que o próprio usuário pode escolher. */
export const SELECTABLE_ROLES: Exclude<UserRole, "admin">[] = [
  "student",
  "teacher",
  "professional",
];

export type ToolStatus = "draft" | "pending" | "published" | "archived";

export const TOOL_STATUS_LABELS: Record<ToolStatus, string> = {
  draft: "Rascunho",
  pending: "Em revisão",
  published: "Publicada",
  archived: "Arquivada",
};

export type ToolEmbedMode = "embed" | "external";

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  institution: string | null;
  bio: string | null;
  linkedin_url: string | null;
  lattes_url: string | null;
}

export interface Tool {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string | null;
  category: string | null;
  embed_url: string | null;
  embed_mode: ToolEmbedMode;
  status: ToolStatus;
  is_featured: boolean;
  owner_id: string | null;
}
