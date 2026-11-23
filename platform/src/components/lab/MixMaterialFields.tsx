"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { ConcreteMaterial } from "@/lib/data/concrete";

interface MixMaterialFieldsProps {
  materials: ConcreteMaterial[];
}

export function MixMaterialFields({ materials }: MixMaterialFieldsProps) {
  const [rows, setRows] = useState([0]);

  function addRow() {
    setRows((current) => [...current, Math.max(...current) + 1]);
  }

  function removeRow(index: number) {
    setRows((current) => current.filter((row) => row !== index));
  }

  return (
    <div className="mx-lab-material-rows">
      {rows.map((row, index) => (
        <div className="mx-lab-material-row" key={row}>
          <div className="mx-field">
            <label htmlFor={`mix-material-${row}`}>Material {index + 1}</label>
            <select id={`mix-material-${row}`} className="mx-input" name="materialId" required>
              <option value="">Selecione</option>
              {materials.map((material) => (
                <option key={material.id_MaterialEspecie} value={material.id_MaterialEspecie}>
                  {material.NomeComercial}{material.MarcaComercial ? ` · ${material.MarcaComercial}` : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="mx-field">
            <label htmlFor={`mix-quantity-${row}`}>Quantidade unitária</label>
            <input
              id={`mix-quantity-${row}`}
              className="mx-input"
              type="number"
              name="quantity"
              step="0.0001"
              min="0.0001"
              placeholder="Ex.: 0,45"
              required
            />
          </div>
          {rows.length > 1 && (
            <button
              className="mx-icon-btn mx-lab-remove-row"
              type="button"
              onClick={() => removeRow(row)}
              aria-label={`Remover material ${index + 1}`}
            >
              <X aria-hidden="true" size={17} />
            </button>
          )}
        </div>
      ))}
      <button className="mx-btn mx-btn--ghost mx-lab-add-row" type="button" onClick={addRow}>
        <Plus aria-hidden="true" size={17} />
        Adicionar material
      </button>
    </div>
  );
}
