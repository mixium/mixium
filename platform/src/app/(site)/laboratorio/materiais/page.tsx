import type { Metadata } from "next";
import { EmptyState, Field, LabChrome, LabHeading, LabStatus } from "@/components/lab/LabChrome";
import { createMaterialAction } from "@/app/(site)/laboratorio/actions";
import { getLabClient, listConcreteMaterials, MATERIAL_TYPES, MATERIAL_TYPE_LABELS, formatLabNumber } from "@/lib/data/concrete";

export const metadata: Metadata = { title: "Materiais do concreto" };

interface MaterialsPageProps {
  searchParams: Promise<{ salvo?: string; erro?: string }>;
}

export default async function MaterialsPage({ searchParams }: MaterialsPageProps) {
  const [params, db] = await Promise.all([searchParams, getLabClient()]);
  const materials = await listConcreteMaterials(db);

  return (
    <LabChrome active="/laboratorio/materiais">
      <LabHeading title="Materiais" lead="Cadastre e consulte os materiais usados nos traços de concreto." />
      <LabStatus params={params} />

      <div className="mx-lab-layout">
        <section className="mx-panel">
          <h2 className="mx-panel__title">Adicionar material</h2>
          <form action={createMaterialAction} className="mx-form">
            <Field label="Nome comercial" htmlFor="material-name">
              <input id="material-name" className="mx-input" name="NomeComercial" maxLength={100} required />
            </Field>
            <Field label="Tipo" htmlFor="material-type">
              <select id="material-type" className="mx-input" name="tipo_material" required defaultValue="">
                <option value="" disabled>Selecione</option>
                {MATERIAL_TYPES.map((type) => <option key={type} value={type}>{MATERIAL_TYPE_LABELS[type]}</option>)}
              </select>
            </Field>
            <Field label="Marca" htmlFor="material-brand">
              <input id="material-brand" className="mx-input" name="MarcaComercial" maxLength={100} />
            </Field>
            <Field label="Massa específica (g/cm³)" htmlFor="material-mass" hint="Opcional. Deve ser maior que zero.">
              <input id="material-mass" className="mx-input" name="MassaEspecifica_g_cm3" type="number" min="0.001" step="0.001" />
            </Field>
            <button className="mx-btn" type="submit">Salvar material</button>
          </form>
        </section>

        <section className="mx-panel">
          <div className="mx-lab-section-head">
            <div>
              <h2 className="mx-panel__title">Materiais cadastrados</h2>
              <p className="mx-lab-muted">{materials.length} registros</p>
            </div>
          </div>
          {materials.length ? (
            <div className="mx-lab-table-wrap">
              <table className="mx-lab-table">
                <thead><tr><th>Material</th><th>Tipo</th><th>Massa específica</th></tr></thead>
                <tbody>{materials.map((material) => (
                  <tr key={material.id_MaterialEspecie}>
                    <td><strong>{material.NomeComercial}</strong>{material.MarcaComercial && <small>{material.MarcaComercial}</small>}</td>
                    <td>{material.tipo_material ? MATERIAL_TYPE_LABELS[material.tipo_material] ?? material.tipo_material : "—"}</td>
                    <td>{formatLabNumber(material.MassaEspecifica_g_cm3, 3)}{material.MassaEspecifica_g_cm3 ? " g/cm³" : ""}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : <EmptyState>Adicione os primeiros materiais para usá-los na composição dos traços.</EmptyState>}
        </section>
      </div>
    </LabChrome>
  );
}
