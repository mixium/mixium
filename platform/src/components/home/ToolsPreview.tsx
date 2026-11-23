import Link from "next/link";
import { listPublishedTools } from "@/lib/data/tools";
import { ToolList } from "@/components/tools/ToolList";

export async function ToolsPreview() {
  const tools = await listPublishedTools(4);

  return (
    <section className="mx-section" aria-labelledby="mx-tools-title">
      <div className="mx-shell">
        <div className="mx-section__head">
          <h2 id="mx-tools-title" className="mx-section__title">
            Ferramentas
          </h2>
          <Link href="/ferramentas" className="mx-link">
            Ver todas as ferramentas
          </Link>
        </div>

        {tools.length > 0 ? (
          <ToolList tools={tools} />
        ) : (
          <div className="mx-empty">
            <strong>Nenhuma ferramenta publicada ainda.</strong>
            As ferramentas aparecem aqui assim que forem publicadas na plataforma.
          </div>
        )}
      </div>
    </section>
  );
}
