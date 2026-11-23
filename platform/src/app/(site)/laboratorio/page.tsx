import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Beaker, ClipboardList, Factory, FlaskConical, Layers3, Leaf } from "lucide-react";
import { LabChrome, LabHeading } from "@/components/lab/LabChrome";
import { getLabClient, listConcreteMaterials, listConcreteMixes, listConcreteProductions, listEmissionFactors, listStrengthSamples } from "@/lib/data/concrete";

export const metadata: Metadata = {
  title: "Ferramenta de concreto",
  description: "Materiais, traços, produções, ensaios e fatores de emissão do concreto.",
};

const cards = [
  { href: "/laboratorio/materiais", label: "Materiais", detail: "Cadastro e consulta de materiais da composição.", icon: Layers3 },
  { href: "/laboratorio/fatores-emissao", label: "Fatores de emissão", detail: "Fontes e fatores para estimar emissões incorporadas.", icon: Leaf },
  { href: "/laboratorio/tracos", label: "Traços", detail: "Composição unitária, parâmetros e ficha técnica imprimível.", icon: ClipboardList },
  { href: "/laboratorio/producoes", label: "Produções", detail: "Registre abatimento e dados do concreto produzido.", icon: Factory },
  { href: "/laboratorio/amostras", label: "Corpos de prova", detail: "Acompanhe rompimento e resistência à compressão.", icon: FlaskConical },
] as const;

export default async function LaboratoryPage() {
  const db = await getLabClient();
  const [materials, factors, mixes, productions, samples] = await Promise.all([
    listConcreteMaterials(db),
    listEmissionFactors(db),
    listConcreteMixes(db),
    listConcreteProductions(db),
    listStrengthSamples(db),
  ]);
  const metrics = [
    ["Materiais", materials.length],
    ["Traços", mixes.length],
    ["Produções", productions.length],
    ["Ensaios", samples.length],
  ] as const;

  return (
    <LabChrome active="/laboratorio">
      <LabHeading
        title="Dados do concreto, em um só lugar"
        lead="A ferramenta reúne materiais, traços, produção e ensaios do concreto. O modo temporário de teste está aberto sem login e compartilha os registros entre visitantes."
      />

      <section className="mx-lab-metrics" aria-label="Resumo do banco técnico">
        {metrics.map(([label, value]) => (
          <div className="mx-lab-metric" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
        <div className="mx-lab-metric mx-lab-metric--emission">
          <span>Fatores de emissão</span>
          <strong>{factors.length}</strong>
        </div>
      </section>

      <div className="mx-lab-card-grid">
        {cards.map(({ href, label, detail, icon: Icon }) => (
          <Link className="mx-lab-card" href={href} key={href}>
            <span className="mx-lab-card__icon"><Icon aria-hidden="true" /></span>
            <span className="mx-lab-card__copy">
              <strong>{label}</strong>
              <span>{detail}</span>
            </span>
            <ArrowUpRight className="mx-lab-card__arrow" aria-hidden="true" size={18} />
          </Link>
        ))}
      </div>

      <aside className="mx-lab-callout">
        <Beaker aria-hidden="true" />
        <p>
          Cadastre um traço para montar a composição por material, consultar emissões estimadas e
          imprimir uma ficha técnica em PDF.
        </p>
        <Link className="mx-btn" href="/laboratorio/tracos">Abrir traços</Link>
      </aside>
    </LabChrome>
  );
}
