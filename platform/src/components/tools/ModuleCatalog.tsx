"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiErrorMessage, MODULES_API_URL, type ModuleSummary } from "@/lib/modules-api";

const initialModule: ModuleSummary = {
  id: "ipt-epusp",
  nome: "Dosagem IPT/EPUSP",
  descricao: "Calcula traço unitário e consumos de materiais por metro cúbico.",
};

export function ModuleCatalog({
  limit,
  showApiWarning = true,
}: {
  limit?: number;
  showApiWarning?: boolean;
}) {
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

  const visibleModules = limit ? modules.slice(0, limit) : modules;

  return (
    <>
      {showApiWarning && apiWarning && (
        <p className="mx-notice mx-notice--info" role="status">{apiWarning}</p>
      )}
      {visibleModules.length > 0 && (
        <ul className="mx-tool-list" aria-label="Calculadoras">
          {visibleModules.map((module) => (
            <li key={module.id}>
              <Link href={`/modulos/${module.id}`} className="mx-tool-row">
                <span className="mx-tool-row__name">{module.nome}</span>
                <span className="mx-tool-row__summary">{module.descricao}</span>
                <span className="mx-tool-row__tag">Calculadora</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
