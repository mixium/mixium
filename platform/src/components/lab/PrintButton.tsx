"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button className="mx-btn mx-lab-print-actions" type="button" onClick={() => window.print()}>
      <Printer aria-hidden="true" size={18} />
      Imprimir / salvar em PDF
    </button>
  );
}
