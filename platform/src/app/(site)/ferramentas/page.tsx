import type { Metadata } from "next";
import { listPublishedTools } from "@/lib/data/tools";
import { ToolCatalog } from "@/components/tools/ToolCatalog";
import { ModuleCatalog } from "@/components/tools/ModuleCatalog";

export const metadata: Metadata = {
  title: "Ferramentas",
  description: "Catálogo de ferramentas digitais para o concreto e a engenharia.",
};

export default async function ToolsPage() {
  const tools = await listPublishedTools();

  return (
    <div className="mx-shell mx-page">
      <h1 className="mx-page__title">Ferramentas</h1>
      <p className="mx-page__lead">
        Escolha uma ferramenta publicada ou abra um módulo de cálculo integrado.
      </p>

      <div style={{ marginTop: 40 }}>
        <ToolCatalog tools={tools} />
        <ModuleCatalog />
      </div>
    </div>
  );
}
