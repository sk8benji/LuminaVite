"use client";

import React from "react";
import { resolveColor } from "@/lib/save-the-date-bg";

/**
 * Selector de color por categoría (título / subtítulo / texto) para
 * templates Save the Date.
 *
 * Valor "" = color DEFAULT del template. El default siempre se puede
 * volver a escoger con el botón "Default del template"; elegir un color
 * solo lo reemplaza en esta plantilla y se ve al instante en el preview.
 */
export default function StdColorPicker({
  label,
  value,
  defaultColor,
  onChange,
}: {
  label: string;
  value: string;
  /** Color default aproximado del template, solo para mostrar la muestra. */
  defaultColor: string;
  onChange: (value: string) => void;
}) {
  const elegido = resolveColor(value);
  const muestra = elegido || defaultColor;

  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-bold text-stone-700">{label}</label>
      <div className="flex items-center gap-2">
        <label
          className="relative shrink-0 w-10 h-9 rounded-xl border border-stone-300 cursor-pointer overflow-hidden"
          style={{ backgroundColor: muestra }}
          title="Escoger color"
        >
          <input
            type="color"
            value={muestra}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
        </label>
        <input
          type="text"
          value={elegido || ""}
          placeholder={defaultColor}
          onChange={(e) => {
            const v = e.target.value.trim();
            if (v === "") onChange("");
            else if (/^#[0-9a-fA-F]{0,6}$/.test(v)) onChange(v);
          }}
          onBlur={(e) => {
            const ok = resolveColor(e.target.value);
            onChange(ok || "");
          }}
          className="w-24 px-2.5 py-2 rounded-xl border border-stone-200 bg-white text-xs font-mono text-stone-900 focus:outline-none focus:border-[#7A002A]"
        />
        {elegido ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="shrink-0 px-3 py-2 rounded-xl bg-white border border-stone-300 text-xs font-bold text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            Default del template
          </button>
        ) : (
          <span className="text-[11px] font-semibold text-stone-500">
            Default del template
          </span>
        )}
      </div>
    </div>
  );
}

/** Color default aproximado por template y categoría (solo para la muestra). */
export function colorDefaultStd(
  estiloPlantilla: string | null | undefined,
  categoria: "titulo" | "subtitulo" | "texto"
): string {
  const estilo = (estiloPlantilla || "").toUpperCase();
  if (estilo.includes("QUINCE_ROSADO")) {
    return { titulo: "#7a5c32", subtitulo: "#8c6b38", texto: "#5c4538" }[categoria];
  }
  if (estilo.includes("SAVE_OUR_DATE")) {
    return { titulo: "#faf6f0", subtitulo: "#c5a059", texto: "#faf6f0" }[categoria];
  }
  // Coquette Pink y resto: crema sobre oscuro
  return { titulo: "#faf6f0", subtitulo: "#faf6f0", texto: "#faf6f0" }[categoria];
}
