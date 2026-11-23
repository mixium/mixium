import { getSiteOrigin } from "@/lib/env";

export interface FrameConfig {
  src: string;
  sandbox: string;
}

const BASE_SANDBOX = [
  "allow-scripts",
  "allow-forms",
  "allow-downloads",
  "allow-popups",
  "allow-modals",
];

/**
 * Decide como uma ferramenta pode ser embutida.
 *
 * - Só URLs absolutas https (http apenas para localhost em desenvolvimento).
 * - `allow-same-origin` só é concedido quando a ferramenta roda em uma origem
 *   DIFERENTE da plataforma. Se a origem da plataforma é desconhecida ou
 *   igual à da ferramenta, o sandbox é estrito: script + same-origin numa
 *   mesma origem permitiria escapar do sandbox e ler a sessão do usuário.
 */
export function getFrameConfig(rawUrl: string | null): FrameConfig | null {
  if (!rawUrl) return null;

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }

  const isLocalDev =
    process.env.NODE_ENV !== "production" &&
    url.protocol === "http:" &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1");

  if (url.protocol !== "https:" && !isLocalDev) return null;

  const site = getSiteOrigin();
  const canTrustOrigin = site !== null && url.origin !== site;

  return {
    src: url.toString(),
    sandbox: (canTrustOrigin ? [...BASE_SANDBOX, "allow-same-origin"] : BASE_SANDBOX).join(" "),
  };
}
