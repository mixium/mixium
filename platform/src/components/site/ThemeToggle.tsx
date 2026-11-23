"use client";

import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "mixium-theme";

export function ThemeToggle({ className = "" }: { className?: string }) {
  function toggle() {
    const root = document.documentElement;
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // armazenamento indisponível: o tema vale só para esta sessão
    }
  }

  return (
    <button
      type="button"
      className={`mx-icon-btn mx-theme-toggle ${className}`.trim()}
      onClick={toggle}
      aria-label="Alternar entre tema claro e escuro"
      title="Alternar tema"
    >
      <Sun className="mx-theme-toggle__sun" aria-hidden="true" />
      <Moon className="mx-theme-toggle__moon" aria-hidden="true" />
    </button>
  );
}
