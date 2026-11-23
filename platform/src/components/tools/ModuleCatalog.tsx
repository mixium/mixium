"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiErrorMessage, MODULES_API_URL, type ModuleSummary } from "@/lib/modules-api";

const initialModule: ModuleSummary = {
  id: "ipt-epusp",
  nome: "Dosagem IPT/EPUSP",
  descricao: "Calcula traço unitário e consumos de materiais por metro cúbico.",
};

export function ModuleCatalog() {
  const [modules, setModules] = useState<ModuleSummary[]>([initialModule]);
  const [apiWarning, setApiWarning] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`${MODULES_API_URL}/modulos`)
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(apiErrorMessage(payload));
        return payload as ModuleSummary[];
      })
      .then((items) => {
        if (!active) return;
        setModules(items);
        setApiWarning("");
      })
      .catch(() => {
        if (active) setApiWarning("Inicie a API Python para carregar a lista atualizada de módulos.");
      });
    return () => { active = false; };
  }, []);

  return (
    <section aria-labelledby="mx-modules-title" style={{ marginTop: 48 }}>
      <h2 className="mx-section__title" id="mx-modules-title">Módulos de cálculo</h2>
      <p className="mx-page__lead">Calculadoras integradas ao Mixium.</p>
      {apiWarning && <p className="mx-notice mx-notice--info" role="status">{apiWarning}</p>}
      <ul className="mx-module-cards">
        {modules.map((module) => (
          <li key={module.id}>
            <Link href={`/modulos/${module.id}`} className="mx-module-card">
              <span className="mx-module-card__tag">Módulo</span>
              <span className="mx-module-card__name">{module.nome}</span>
              <span className="mx-module-card__summary">{module.descricao}</span>
              <span className="mx-module-card__action">Abrir calculadora →</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
