import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { LabChrome, LabHeading } from "@/components/lab/LabChrome";
import { PrintButton } from "@/components/lab/PrintButton";
import {
  formatLabNumber,
  getConcreteMix,
  getLabClient,
  listConcreteMaterials,
  listEmissionFactors,
  listMixMaterials,
  numeric,
} from "@/lib/data/concrete";

export const metadata: Metadata = { title: "Ficha técnica do traço" };

interface MixSheetPageProps {
  params: Promise<{ id: string }>;
}

export default async function MixSheetPage({ params }: MixSheetPageProps) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) notFound();

  const db = await getLabClient();
  const [mix, materials, associations, factors] = await Promise.all([
    getConcreteMix(db, id),
    listConcreteMaterials(db),
    listMixMaterials(db),
    listEmissionFactors(db),
  ]);
  if (!mix) notFound();

  const materialById = new Map(materials.map((material) => [material.id_MaterialEspecie, material]));
  const rows = associations
    .filter((association) => association.id_Traco === id)
    .map((association) => {
      const material = materialById.get(association.id_MaterialEspecie);
      const materialFactors = factors
        .filter((factor) => factor.id_MaterialEspecie === association.id_MaterialEspecie)
        .map((factor) => numeric(factor.Valor_FatorEmissao))
        .filter((value): value is number => value !== null);
      const factorMin = materialFactors.length ? Math.min(...materialFactors) : null;
      const factorMax = materialFactors.length ? Math.max(...materialFactors) : null;
      const consumption = (numeric(association.Quantidade_unitaria) ?? 0) * (numeric(mix.ConsumoCimento_kg_m3) ?? 0);
      return {
        name: material?.NomeComercial ?? `Material ${association.id_MaterialEspecie}`,
        ratio: association.Quantidade_unitaria,
        consumption,
        factorMin,
        factorMax,
        emissionMin: factorMin === null ? null : consumption * factorMin,
        emissionMax: factorMax === null ? null : consumption * factorMax,
      };
    });
  const totalMin = rows.reduce((sum, row) => sum + (row.emissionMin ?? 0), 0);
  const totalMax = rows.reduce((sum, row) => sum + (row.emissionMax ?? 0), 0);
  const hasFactors = rows.some((row) => row.emissionMin !== null || row.emissionMax !== null);
  const dateLabel = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(new Date());

  return (
    <LabChrome active="/laboratorio/tracos">
      <div className="mx-lab-sheet-toolbar mx-lab-print-actions">
        <Link href="/laboratorio/tracos" className="mx-back"><ArrowLeft aria-hidden="true" /> Voltar aos traços</Link>
        <PrintButton />
      </div>
      <div className="mx-lab-sheet">
        <div className="mx-lab-sheet__brand">
          <strong>MIXIUM</strong><span>Ferramenta de concreto</span>
        </div>
        <LabHeading title={mix.Nome || `Traço ${mix.id_Traco}`} lead="Ficha técnica de composição e estimativa de emissões incorporadas." />

        <section className="mx-lab-sheet-meta" aria-label="Parâmetros do traço">
          <div><span>Tipo</span><strong>{mix.TipoConcreto || "—"}</strong></div>
          <div><span>fck estimado aos 28 dias</span><strong>{formatLabNumber(mix.fckest28_MPa)} MPa</strong></div>
          <div><span>Abatimento alvo</span><strong>{formatLabNumber(mix.SlumpAlvo_cm)} cm</strong></div>
          <div><span>Consumo de cimento</span><strong>{formatLabNumber(mix.ConsumoCimento_kg_m3)} kg/m³</strong></div>
          <div><span>Massa específica real</span><strong>{formatLabNumber(mix.massaespecifica_real_kg_m3)} kg/m³</strong></div>
          <div><span>Emissão calculada</span><strong>{hasFactors ? `${formatLabNumber(totalMin, 3)} – ${formatLabNumber(totalMax, 3)} kg CO₂e/m³` : "Sem fatores cadastrados"}</strong></div>
        </section>

        <section className="mx-lab-sheet-table">
          <h2>Composição e fatores de emissão</h2>
          {rows.length ? (
            <div className="mx-lab-table-wrap">
              <table className="mx-lab-table">
                <thead><tr><th>Material</th><th>Quantidade unitária</th><th>Consumo (kg/m³)</th><th>Fator mín. / máx.</th><th>Emissão mín. / máx. (kg CO₂e/m³)</th></tr></thead>
                <tbody>{rows.map((row, index) => (
                  <tr key={`${row.name}-${index}`}>
                    <td><strong>{row.name}</strong></td>
                    <td>{formatLabNumber(row.ratio, 4)}</td>
                    <td>{formatLabNumber(row.consumption)}</td>
                    <td>{row.factorMin === null ? "—" : `${formatLabNumber(row.factorMin, 6)} / ${formatLabNumber(row.factorMax, 6)}`}</td>
                    <td>{row.emissionMin === null ? "—" : `${formatLabNumber(row.emissionMin, 3)} / ${formatLabNumber(row.emissionMax, 3)}`}</td>
                  </tr>
                ))}</tbody>
                <tfoot><tr><th colSpan={4}>Total Cmat estimado</th><th>{hasFactors ? `${formatLabNumber(totalMin, 3)} / ${formatLabNumber(totalMax, 3)}` : "—"}</th></tr></tfoot>
              </table>
            </div>
          ) : <p className="mx-notice mx-notice--info">Este traço ainda não tem materiais associados.</p>}
        </section>

        <footer className="mx-lab-sheet__footer">
          <span>Valores calculados a partir dos fatores registrados no banco técnico.</span>
          <span>Emitido em {dateLabel}</span>
        </footer>
      </div>
    </LabChrome>
  );
}
