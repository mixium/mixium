import type { Metadata } from "next";
import { EmptyState, Field, LabChrome, LabHeading, LabStatus } from "@/components/lab/LabChrome";
import { createProductionAction } from "@/app/(site)/laboratorio/actions";
import { formatLabDate, formatLabNumber, getLabClient, listConcreteMixes, listConcreteProductions } from "@/lib/data/concrete";

export const metadata: Metadata = { title: "Produções de concreto" };

interface ProductionsPageProps {
  searchParams: Promise<{ salvo?: string; erro?: string }>;
}

export default async function ProductionsPage({ searchParams }: ProductionsPageProps) {
  const [params, db] = await Promise.all([searchParams, getLabClient()]);
  const [mixes, productions] = await Promise.all([listConcreteMixes(db), listConcreteProductions(db)]);
  const mixesById = new Map(mixes.map((mix) => [mix.id_Traco, mix]));

  return (
    <LabChrome active="/laboratorio/producoes">
      <LabHeading title="Produções" lead="Registre cada produção e acompanhe os dados medidos no concreto fresco e endurecido." />
      <LabStatus params={params} />

      <div className="mx-lab-layout">
        <section className="mx-panel">
          <h2 className="mx-panel__title">Registrar produção</h2>
          <form action={createProductionAction} className="mx-form">
            <Field label="Traço" htmlFor="production-mix">
              <select id="production-mix" className="mx-input" name="id_Traco" required defaultValue="">
                <option value="" disabled>Selecione um traço</option>
                {mixes.map((mix) => <option key={mix.id_Traco} value={mix.id_Traco}>{mix.Nome ?? `Traço ${mix.id_Traco}`}</option>)}
              </select>
            </Field>
            <Field label="Data da produção" htmlFor="production-date">
              <input id="production-date" className="mx-input" name="DataProducao" type="date" required />
            </Field>
            <div className="mx-form__row">
              <Field label="Abatimento (cm)" htmlFor="production-slump">
                <input id="production-slump" className="mx-input" name="SlumpProducao_cm" type="number" min="0" step="0.1" />
              </Field>
              <Field label="fcm28 (MPa)" htmlFor="production-fcm">
                <input id="production-fcm" className="mx-input" name="fcm28_MPa" type="number" min="0" step="0.1" />
              </Field>
            </div>
            <Field label="Massa específica fresca (kg/m³)" htmlFor="production-density">
              <input id="production-density" className="mx-input" name="Massa_especifica_fresca_kg_m3" type="number" min="0" step="0.1" />
            </Field>
            {!mixes.length && <p className="mx-notice mx-notice--info">Cadastre um traço antes de registrar a produção.</p>}
            <button className="mx-btn" type="submit" disabled={!mixes.length}>Salvar produção</button>
          </form>
        </section>

        <section className="mx-panel">
          <div className="mx-lab-section-head">
            <div><h2 className="mx-panel__title">Produções cadastradas</h2><p className="mx-lab-muted">{productions.length} registros</p></div>
          </div>
          {productions.length ? (
            <div className="mx-lab-table-wrap">
              <table className="mx-lab-table">
                <thead><tr><th>Data</th><th>Traço</th><th>Abatimento</th><th>fcm28</th><th>Massa fresca</th></tr></thead>
                <tbody>{productions.map((production) => (
                  <tr key={production.id_Concreto}>
                    <td>{formatLabDate(production.DataProducao)}</td>
                    <td><strong>{production.id_Traco ? mixesById.get(production.id_Traco)?.Nome ?? `Traço ${production.id_Traco}` : "—"}</strong></td>
                    <td>{formatLabNumber(production.SlumpProducao_cm)} cm</td>
                    <td>{formatLabNumber(production.fcm28_MPa)} MPa</td>
                    <td>{formatLabNumber(production.Massa_especifica_fresca_kg_m3)} kg/m³</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : <EmptyState>Depois de registrar uma produção, use-a como referência ao cadastrar corpos de prova.</EmptyState>}
        </section>
      </div>
    </LabChrome>
  );
}
