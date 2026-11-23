"use client";

import { useMemo, useState } from "react";
import type { Tool } from "@/lib/types";
import { ToolList } from "./ToolList";

export function ToolCatalog({ tools }: { tools: Tool[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");

  const categories = useMemo(
    () =>
      Array.from(new Set(tools.map((t) => t.category).filter((c): c is string => Boolean(c)))).sort(
        (a, b) => a.localeCompare(b, "pt-BR"),
      ),
    [tools],
  );

  const visible = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("pt-BR");
    return tools.filter((tool) => {
      if (category && tool.category !== category) return false;
      if (!term) return true;
      return `${tool.name} ${tool.summary} ${tool.category ?? ""}`
        .toLocaleLowerCase("pt-BR")
        .includes(term);
    });
  }, [tools, query, category]);

  if (tools.length === 0) {
    return (
      <div className="mx-empty">
        <strong>Nenhuma ferramenta publicada ainda.</strong>
        As ferramentas aparecem aqui assim que forem publicadas na plataforma.
      </div>
    );
  }

  return (
    <>
      <div className="mx-filters">
        <input
          type="search"
          className="mx-input mx-filters__search"
          placeholder="Buscar por nome, resumo ou categoria"
          aria-label="Buscar ferramentas"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {categories.length > 0 && (
          <select
            className="mx-input"
            style={{ width: "auto" }}
            aria-label="Filtrar por categoria"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">Todas as categorias</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
      </div>

      {visible.length > 0 ? (
        <ToolList tools={visible} />
      ) : (
        <div className="mx-empty">
          <strong>Nada encontrado.</strong>
          Tente outro termo ou limpe o filtro de categoria.
        </div>
      )}
    </>
  );
}
