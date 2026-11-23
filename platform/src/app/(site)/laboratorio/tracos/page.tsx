import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";
import { EmptyState, Field, LabChrome, LabHeading, LabStatus } from "@/components/lab/LabChrome";
import { MixMaterialFields } from "@/components/lab/MixMaterialFields";
import { createMixAction } from "@/app/(site)/laboratorio/actions";
import { formatLabNumber, getLabClient, listConcreteMaterials, listConcreteMixes, listMixMaterials } from "@/lib/data/concrete";

export const metadata: Metadata = { title: "Traços de concreto" };

interface MixesPageProps {
  searchParams: Promise<{ salvo?: string; erro?: string }>;
}

export default async function MixesPage({ searchParams }: MixesPageProps) {
  const [params, db] = await Promise.all([searchParams, getLabClient()]);
  const [materials, mixes, mixMaterials] = await Promise.all([
    listConcreteMaterials(db),
    listConcreteMixes(db),
    listMixMaterials(db),
  ]);
  const materialNames = new Map(materials.map((material) => [material.id_MaterialEspecie, material.NomeComercial]));
  const composition = new Map<number, string[]>();
  for (const item of mixMaterials) {
    const rows = composition.get(item.id_Traco) ?? [];
    rows.push(`${materialNames.get(item.id_MaterialEspecie) ?? "Material"} (${formatLabNumber(item.Quantidade_unitaria, 4)})`);
    composition.set(item.id_Traco, rows);
  }

  return (
    <LabChrome active="/laboratorio/tracos">
      <LabHeading title="Traços de concreto" lead="Monte a composição unitária e consulte a ficha de cada traço." />
      <LabStatus params={params} />

      <div className="mx-lab-layout">
        <section className="mx-panel">
          <h2 className="mx-panel__title">Cadastrar traço</h2>
          <form action={createMixAction} className="mx-form">
            <Field label="Nome do traço" htmlFor="mix-name">
              <input id="mix-name" className="mx-input" name="Nome" maxLength={100} required />
            </Field>
            <div className="mx-form__row">
              <Field label="Tipo de concreto" htmlFor="mix-type">
                <input id="mix-type" className="mx-input" name="TipoConcreto" maxLength={50} placeholder="Ex.: estrutural" />
              </Field>
              <Field label="Cor" htmlFor="mix-color">
                <select id="mix-color" className="mx-input" name="Cor" defaultValue="Cinza">
                  <option>Cinza</option><option>Branco</option><option>Colorido</option>
                </select>
              </Field>
            </div>
            <div className="mx-form__row">
              <Field label="fck estimado aos 28 dias (MPa)" htmlFor="mix-fck">
                <input id="mix-fck" className="mx-input" name="fckest28_MPa" type="number" min="0" step="0.1" />
              </Field>
              <Field label="Abatimento alvo (cm)" htmlFor="mix-slump">
                <input id="mix-slump" className="mx-input" name="SlumpAlvo_cm" type="number" min="0" step="0.1" />
              </Field>
            </div>
            <div className="mx-form__row">
              <Field label="Consumo de cimento (kg/m³)" htmlFor="mix-cement">
                <input id="mix-cement" className="mx-input" name="ConsumoCimento_kg_m3" type="number" min="0.01" step="0.01" required />
              </Field>
              <Field label="Massa específica real (kg/m³)" htmlFor="mix-density">
                <input id="mix-density" className="mx-input" name="massaespecifica_real_kg_m3" type="number" min="0" step="0.001" />
              </Field>
            </div>
            <div className="mx-lab-subsection">
              <div className="mx-lab-section-head">
                <h3>Composição unitária</h3>
                <span className="mx-field__hint">quantidade por parte de cimento</span>
              </div>
              {materials.length ? <MixMaterialFields materials={materials} /> : (
                <div className="mx-notice mx-notice--info">
                  Cadastre materiais antes de criar um traço. <Link className="mx-link" href="/laboratorio/materiais">Abrir materiais</Link>
                </div>
              )}
            </div>
            <button className="mx-btn" type="submit" disabled={!materials.length}>Salvar traço</button>
          </form>
        </section>

        <section className="mx-panel">
          <div className="mx-lab-section-head">
            <div><h2 className="mx-panel__title">Traços cadastrados</h2><p className="mx-lab-muted">{mixes.length} registros</p></div>
          </div>
          {mixes.length ? (
            <div className="mx-lab-table-wrap">
              <table className="mx-lab-table">
                <thead><tr><th>Traço</th><th>fck</th><th>Cimento</th><th>Composição</th><th><span className="mx-sr-only">Ficha</span></th></tr></thead>
                <tbody>{mixes.map((mix) => (
                  <tr key={mix.id_Traco}>
                    <td><strong>{mix.Nome || "Traço sem nome"}</strong><small>{mix.TipoConcreto || "Tipo não informado"}</small></td>
                    <td>{formatLabNumber(mix.fckest28_MPa)} MPa</td>
                    <td>{formatLabNumber(mix.ConsumoCimento_kg_m3)} kg/m³</td>
                    <td>{composition.get(mix.id_Traco)?.join(" · ") || "Sem composição"}</td>
                    <td><Link className="mx-icon-btn mx-lab-report-link" href={`/laboratorio/tracos/${mix.id_Traco}/ficha`} aria-label={`Abrir ficha de ${mix.Nome ?? "traço"}`} title="Abrir ficha"><FileText aria-hidden="true" size={17} /></Link></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : <EmptyState>Os traços cadastrados aqui serão compartilhados com a área de produções.</EmptyState>}
        </section>
      </div>
    </LabChrome>
  );
}
