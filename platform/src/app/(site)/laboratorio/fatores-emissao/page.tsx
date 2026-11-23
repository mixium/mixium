import type { Metadata } from "next";
import { Trash2 } from "lucide-react";
import { EmptyState, Field, LabChrome, LabHeading, LabStatus } from "@/components/lab/LabChrome";
import { createEmissionFactorAction, deleteEmissionFactorAction } from "@/app/(site)/laboratorio/actions";
import {
  EMISSION_SCOPES,
  EMISSION_SCOPE_LABELS,
  formatLabNumber,
  getLabClient,
  listConcreteMaterials,
  listEmissionFactors,
} from "@/lib/data/concrete";

export const metadata: Metadata = { title: "Fatores de emissão" };

interface EmissionFactorsPageProps {
  searchParams: Promise<{ salvo?: string; removido?: string; erro?: string }>;
}

export default async function EmissionFactorsPage({ searchParams }: EmissionFactorsPageProps) {
  const [params, db] = await Promise.all([searchParams, getLabClient()]);
  const [materials, factors] = await Promise.all([listConcreteMaterials(db), listEmissionFactors(db)]);
  const materialsById = new Map(materials.map((material) => [material.id_MaterialEspecie, material]));

  return (
    <LabChrome active="/laboratorio/fatores-emissao">
      <LabHeading title="Fatores de emissão" lead="Registre os valores, escopos e referências usados nas estimativas de carbono." />
      <LabStatus params={params} />

      <div className="mx-lab-layout">
        <section className="mx-panel">
          <h2 className="mx-panel__title">Adicionar fator</h2>
          <form action={createEmissionFactorAction} className="mx-form">
            <Field label="Material" htmlFor="factor-material">
              <select id="factor-material" className="mx-input" name="id_MaterialEspecie" required defaultValue="">
                <option value="" disabled>Selecione um material</option>
                {materials.map((material) => <option key={material.id_MaterialEspecie} value={material.id_MaterialEspecie}>{material.NomeComercial}</option>)}
              </select>
            </Field>
            <div className="mx-form__row">
              <Field label="Fator (kg CO₂e/kg)" htmlFor="factor-value">
                <input id="factor-value" className="mx-input" name="Valor_FatorEmissao" type="number" min="0" step="0.000001" required />
              </Field>
              <Field label="Unidade" htmlFor="factor-unit">
                <input id="factor-unit" className="mx-input" name="Unidade" defaultValue="kg CO₂e/kg" maxLength={30} />
              </Field>
            </div>
            <Field label="Escopo" htmlFor="factor-scope">
              <select id="factor-scope" className="mx-input" name="Escopo" required defaultValue="">
                <option value="" disabled>Selecione</option>
                {EMISSION_SCOPES.map((scope) => <option key={scope} value={scope}>{EMISSION_SCOPE_LABELS[scope]}</option>)}
              </select>
            </Field>
            <div className="mx-form__row">
              <Field label="Fonte" htmlFor="factor-source">
                <input id="factor-source" className="mx-input" name="Fonte" maxLength={150} />
              </Field>
              <Field label="Ano de referência" htmlFor="factor-year">
                <input id="factor-year" className="mx-input" name="AnoReferencia" type="number" min="1900" max="2100" step="1" />
              </Field>
            </div>
            <Field label="Norma de referência" htmlFor="factor-standard">
              <input id="factor-standard" className="mx-input" name="NormaReferencia" maxLength={100} />
            </Field>
            <Field label="Observações" htmlFor="factor-notes">
              <textarea id="factor-notes" className="mx-input" name="Observacao" maxLength={255} rows={3} />
            </Field>
            {!materials.length && <p className="mx-notice mx-notice--info">Cadastre um material antes de adicionar fatores.</p>}
            <button className="mx-btn" type="submit" disabled={!materials.length}>Salvar fator</button>
          </form>
        </section>

        <section className="mx-panel">
          <div className="mx-lab-section-head">
            <div><h2 className="mx-panel__title">Fatores cadastrados</h2><p className="mx-lab-muted">{factors.length} registros</p></div>
          </div>
          {factors.length ? (
            <div className="mx-lab-table-wrap">
              <table className="mx-lab-table">
                <thead><tr><th>Material / fonte</th><th>Fator</th><th>Escopo</th><th>Ano</th><th><span className="mx-sr-only">Ações</span></th></tr></thead>
                <tbody>{factors.map((factor) => {
                  const material = factor.id_MaterialEspecie ? materialsById.get(factor.id_MaterialEspecie) : null;
                  return (
                    <tr key={factor.id_FatorEmissao}>
                      <td><strong>{material?.NomeComercial ?? "Material removido"}</strong><small>{factor.Fonte || factor.NormaReferencia || "Sem fonte informada"}</small></td>
                      <td>{formatLabNumber(factor.Valor_FatorEmissao, 6)}<small>{factor.Unidade ?? "kg CO₂e/kg"}</small></td>
                      <td>{factor.Escopo ? EMISSION_SCOPE_LABELS[factor.Escopo] ?? factor.Escopo : "—"}</td>
                      <td>{factor.AnoReferencia ?? "—"}</td>
                      <td>
                        <form action={deleteEmissionFactorAction}>
                          <input type="hidden" name="id" value={factor.id_FatorEmissao} />
                          <button className="mx-icon-btn mx-lab-delete" type="submit" aria-label={`Excluir fator de ${material?.NomeComercial ?? "emissão"}`} title="Excluir fator">
                            <Trash2 aria-hidden="true" size={17} />
                          </button>
                        </form>
                      </td>
                    </tr>
                  );
                })}</tbody>
              </table>
            </div>
          ) : <EmptyState>Registre fatores com suas fontes e anos de referência para calcular emissões dos traços.</EmptyState>}
        </section>
      </div>
    </LabChrome>
  );
}
