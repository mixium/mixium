import type { Metadata } from "next";
import { Trash2 } from "lucide-react";
import { EmptyState, Field, LabChrome, LabHeading, LabStatus } from "@/components/lab/LabChrome";
import { createStrengthSampleAction, deleteStrengthSampleAction } from "@/app/(site)/laboratorio/actions";
import {
  formatLabDate,
  formatLabNumber,
  getLabClient,
  listConcreteMixes,
  listConcreteProductions,
  listStrengthSamples,
  SPECIMEN_DIAMETERS,
} from "@/lib/data/concrete";

export const metadata: Metadata = { title: "Corpos de prova" };

interface SamplesPageProps {
  searchParams: Promise<{ salvo?: string; removido?: string; erro?: string }>;
}

export default async function SamplesPage({ searchParams }: SamplesPageProps) {
  const [params, db] = await Promise.all([searchParams, getLabClient()]);
  const [mixes, productions, samples] = await Promise.all([
    listConcreteMixes(db),
    listConcreteProductions(db),
    listStrengthSamples(db),
  ]);
  const mixNames = new Map(mixes.map((mix) => [mix.id_Traco, mix.Nome ?? `Traço ${mix.id_Traco}`]));
  const productionsById = new Map(productions.map((production) => [production.id_Concreto, production]));

  return (
    <LabChrome active="/laboratorio/amostras">
      <LabHeading title="Corpos de prova" lead="Registre idade, cura e resistência dos ensaios ligados a uma produção." />
      <LabStatus params={params} />

      <div className="mx-lab-layout">
        <section className="mx-panel">
          <h2 className="mx-panel__title">Cadastrar ensaio</h2>
          <form action={createStrengthSampleAction} className="mx-form">
            <Field label="Produção" htmlFor="sample-production">
              <select id="sample-production" className="mx-input" name="id_Concreto" required defaultValue="">
                <option value="" disabled>Selecione uma produção</option>
                {productions.map((production) => (
                  <option key={production.id_Concreto} value={production.id_Concreto}>
                    {formatLabDate(production.DataProducao)} · {production.id_Traco ? mixNames.get(production.id_Traco) ?? "Traço" : "Sem traço"}
                  </option>
                ))}
              </select>
            </Field>
            <div className="mx-form__row">
              <Field label="Data de rompimento" htmlFor="sample-date">
                <input id="sample-date" className="mx-input" name="DataRompimento" type="date" required />
              </Field>
              <Field label="Idade (dias)" htmlFor="sample-age">
                <input id="sample-age" className="mx-input" name="Idade_dias" type="number" min="1" step="1" required />
              </Field>
            </div>
            <div className="mx-form__row">
              <Field label="Resistência à compressão (MPa)" htmlFor="sample-strength">
                <input id="sample-strength" className="mx-input" name="resistencia_compressao_mpa" type="number" min="0.000001" step="0.000001" required />
              </Field>
              <Field label="Número do corpo de prova" htmlFor="sample-number" hint="Opcional; se vazio, o banco gera o número.">
                <input id="sample-number" className="mx-input" name="numero_corpodeprova" type="number" min="1" step="1" />
              </Field>
            </div>
            <div className="mx-form__row">
              <Field label="Diâmetro (cm)" htmlFor="sample-diameter">
                <select id="sample-diameter" className="mx-input" name="diametro_corpodeprova_cm" required defaultValue="">
                  <option value="" disabled>Selecione</option>
                  {SPECIMEN_DIAMETERS.map((diameter) => <option key={diameter} value={diameter}>{diameter}</option>)}
                </select>
              </Field>
              <Field label="Massa do corpo (g)" htmlFor="sample-mass">
                <input id="sample-mass" className="mx-input" name="massa_corpodeprova_g" type="number" min="0.001" step="0.001" required />
              </Field>
            </div>
            <fieldset className="mx-lab-checks">
              <legend>Tipo de cura</legend>
              <label><input type="checkbox" name="tipo_cura" value="umida" /> Cura úmida</label>
              <label><input type="checkbox" name="tipo_cura" value="termica" /> Cura térmica</label>
            </fieldset>
            {!productions.length && <p className="mx-notice mx-notice--info">Cadastre uma produção antes de adicionar corpos de prova.</p>}
            <button className="mx-btn" type="submit" disabled={!productions.length}>Salvar ensaio</button>
          </form>
        </section>

        <section className="mx-panel">
          <div className="mx-lab-section-head">
            <div><h2 className="mx-panel__title">Ensaios cadastrados</h2><p className="mx-lab-muted">{samples.length} registros</p></div>
          </div>
          {samples.length ? (
            <div className="mx-lab-table-wrap">
              <table className="mx-lab-table">
                <thead><tr><th>Corpo / traço</th><th>Rompimento</th><th>Idade</th><th>Resistência</th><th>Cura</th><th><span className="mx-sr-only">Ações</span></th></tr></thead>
                <tbody>{samples.map((sample) => {
                  const production = sample.id_Concreto ? productionsById.get(sample.id_Concreto) : null;
                  return (
                    <tr key={sample.id_ConcretoAmostraResistencia}>
                      <td><strong>CP {sample.numero_corpodeprova}</strong><small>{production?.id_Traco ? mixNames.get(production.id_Traco) ?? "Traço" : "Produção não encontrada"}</small></td>
                      <td>{formatLabDate(sample.DataRompimento)}</td>
                      <td>{sample.Idade_dias ?? "—"} dias</td>
                      <td>{formatLabNumber(sample.resistencia_compressao_mpa, 3)} MPa</td>
                      <td>{sample.tipo_cura?.map((item) => item === "umida" ? "Úmida" : "Térmica").join(" + ") || "—"}</td>
                      <td>
                        <form action={deleteStrengthSampleAction}>
                          <input type="hidden" name="id" value={sample.id_ConcretoAmostraResistencia} />
                          <button className="mx-icon-btn mx-lab-delete" type="submit" aria-label={`Excluir corpo de prova ${sample.numero_corpodeprova}`} title="Excluir ensaio">
                            <Trash2 aria-hidden="true" size={17} />
                          </button>
                        </form>
                      </td>
                    </tr>
                  );
                })}</tbody>
              </table>
            </div>
          ) : <EmptyState>Os corpos de prova registrados serão associados à sua produção de origem.</EmptyState>}
        </section>
      </div>
    </LabChrome>
  );
}
