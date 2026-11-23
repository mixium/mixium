export function firstName(fullName: string | null | undefined, fallback = ""): string {
  const name = (fullName ?? "").trim();
  if (!name) return fallback;
  return name.split(/\s+/)[0];
}

/** Aceita apenas caminhos internos, evitando redirecionamento aberto. */
export function safeNextPath(value: string | null | undefined, fallback = "/painel"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  return value;
}
