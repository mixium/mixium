"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  apiErrorMessage,
  MODULES_API_URL,
  type CalculationResponse,
  type ModuleSchema,
} from "@/lib/modules-api";

export function ModuleRunner({ moduleId }: { moduleId: string }) {
  const [schema, setSchema] = useState<ModuleSchema | null>(null);
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [result, setResult] = useState<CalculationResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${MODULES_API_URL}/modulos/${encodeURIComponent(moduleId)}/schema`)
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(apiErrorMessage(payload));
        return payload as ModuleSchema;
      })
      .then((moduleSchema) => {
        if (!active) return;
        setSchema(moduleSchema);
        setValues(Object.fromEntries(moduleSchema.entradas.map((field) => [
          field.nome,
          field.tipo === "boolean" ? false : "",
        ])));
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Não foi possível carregar o módulo.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [moduleId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!schema) return;
    setSaving(true);
    setError("");
    setResult(null);
    const entradas = Object.fromEntries(schema.entradas.map((field) => {
      const value = values[field.nome];
      if (field.tipo === "boolean") return [field.nome, Boolean(value)];
      if (value === "") return [field.nome, null];
      return [field.nome, field.tipo === "string" ? value : Number(value)];
    }));

    try {
      const response = await fetch(`${MODULES_API_URL}/modulos/${encodeURIComponent(moduleId)}/calcular`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entradas }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(apiErrorMessage(payload));
      setResult(payload as CalculationResponse);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível calcular.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-shell mx-page">
      <Link href="/ferramentas" className="mx-back">← Voltar às ferramentas</Link>
      {loading && <p role="status">Carregando módulo…</p>}
      {error && <p className="mx-notice mx-notice--error" role="alert">{error}</p>}
      {schema && (
        <>
          <header style={{ margin: "24px 0 32px" }}>
            <span className="mx-eyebrow">Módulo de cálculo</span>
            <h1 className="mx-page__title">{schema.nome}</h1>
            <p className="mx-page__lead">{schema.descricao}</p>
          </header>

          <form className="mx-panel mx-form" onSubmit={submit}>
            <h2 className="mx-panel__title">Dados de entrada</h2>
            {schema.entradas.map((field) => (
              <div className="mx-field" key={field.nome}>
                <label htmlFor={`input-${field.nome}`}>
                  {field.rotulo || field.nome.replaceAll("_", " ")}
                  {field.unidade ? ` (${field.unidade})` : ""}
                </label>
                {field.tipo === "boolean" ? (
                  <input
                    id={`input-${field.nome}`}
                    type="checkbox"
                    checked={Boolean(values[field.nome])}
                    required={field.obrigatorio}
                    onChange={(event) => setValues((old) => ({ ...old, [field.nome]: event.target.checked }))}
                  />
                ) : (
                  <input
                    id={`input-${field.nome}`}
                    className="mx-input"
                    type={field.tipo === "string" ? "text" : "number"}
                    min={field.minimo ?? undefined}
                    max={field.maximo ?? undefined}
                    step={field.tipo === "integer" ? 1 : field.tipo === "number" ? "any" : undefined}
                    required={field.obrigatorio}
                    value={String(values[field.nome] ?? "")}
                    onChange={(event) => setValues((old) => ({ ...old, [field.nome]: event.target.value }))}
                  />
                )}
              </div>
            ))}
            <button className="mx-btn" type="submit" disabled={saving || loading}>
              {saving ? "Calculando…" : "Calcular"}
            </button>
          </form>

          {result && (
            <section className="mx-panel" aria-live="polite" style={{ marginTop: 24 }}>
              <h2 className="mx-panel__title">Resultado</h2>
              <ul className="mx-facts">
                {schema.saidas.map((field) => (
                  <li key={field.nome}>
                    <span>{field.rotulo || field.nome.replaceAll("_", " ")}{field.unidade ? ` (${field.unidade})` : ""}</span>
                    <strong>{String(result.saidas[field.nome] ?? "—")}</strong>
                  </li>
                ))}
              </ul>
              <small className="mx-lab-muted">Cálculo salvo. Registro #{result.calculo_id}</small>
            </section>
          )}
        </>
      )}
    </div>
  );
}
