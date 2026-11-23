import { getFrameConfig } from "@/lib/tools";

/**
 * Executa uma ferramenta dentro de um iframe com sandbox.
 * A ferramenta nunca recebe o CSS, o GSAP ou o JavaScript da plataforma.
 */
export function ToolFrame({ url, title }: { url: string | null; title: string }) {
  const config = getFrameConfig(url);

  if (!config) {
    return (
      <div className="mx-notice mx-notice--error" role="alert">
        Esta ferramenta não pode ser exibida aqui: o endereço cadastrado não é uma URL https válida.
      </div>
    );
  }

  return (
    <div className="mx-toolframe">
      <iframe
        src={config.src}
        title={title}
        sandbox={config.sandbox}
        referrerPolicy="no-referrer"
        loading="lazy"
      />
    </div>
  );
}
