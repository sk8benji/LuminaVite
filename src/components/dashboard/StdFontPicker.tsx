"use client";

import React, { useRef, useState } from "react";
import {
  STD_FONT_CATALOG,
  STD_FONT_CATEGORIA_LABEL,
  familiaDesdeArchivo,
  type StdFontCategoria,
} from "@/lib/std-fonts";

/**
 * Selector de fuente para templates Save the Date.
 *
 * - "Default del template" (valor ""): la fuente original del template,
 *   que nunca se borra — vive como fallback en el código.
 * - Catálogo: Google Fonts agrupadas (script / serif / sans).
 * - Subir fuente: archivo WOFF2/WOFF/TTF/OTF a S3 (carpeta `folder`);
 *   el nombre de familia sale del nombre del archivo.
 *
 * El cambio se ve al instante en el preview porque el template inyecta
 * el @import/@font-face de la fuente elegida.
 */
export default function StdFontPicker({
  label,
  family,
  url,
  folder,
  onChange,
}: {
  label: string;
  family: string;
  url: string;
  folder: string;
  onChange: (family: string, url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const esSubida = Boolean(url && family);
  const enCatalogo = STD_FONT_CATALOG.some((f) => f.family === family);
  const selectValue = esSubida ? "__subida__" : enCatalogo ? family : "";

  const handleSelect = (value: string) => {
    setError(null);
    if (value === "__subida__") return; // ya está puesta
    onChange(value, "");
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const tipos: Record<string, string> = {
      woff2: "font/woff2",
      woff: "font/woff",
      ttf: "font/ttf",
      otf: "font/otf",
    };
    if (!tipos[ext]) {
      setError("Formato no permitido. Usa WOFF2, WOFF, TTF u OTF.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("La fuente pesa más de 5 MB.");
      return;
    }

    setSubiendo(true);
    try {
      const presignedRes = await fetch("/api/s3/presigned-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: tipos[ext],
          folder,
          fileSize: file.size,
        }),
      });
      const presignedData = await presignedRes.json();
      if (!presignedRes.ok) {
        throw new Error(presignedData.error || "No se pudo obtener enlace firmado de S3");
      }
      const uploadRes = await fetch(presignedData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": tipos[ext] },
        body: file,
      });
      if (!uploadRes.ok) {
        throw new Error("Falló la transferencia de la fuente a S3.");
      }
      onChange(familiaDesdeArchivo(file.name), presignedData.fileUrl);
    } catch (err: any) {
      setError(err?.message || "Error al subir la fuente");
    } finally {
      setSubiendo(false);
    }
  };

  const categorias: StdFontCategoria[] = ["script", "serif", "sans"];

  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-bold text-stone-700">{label}</label>
      <div className="flex gap-2">
        <select
          value={selectValue}
          onChange={(e) => handleSelect(e.target.value)}
          className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs text-stone-900 focus:outline-none focus:border-[#7A002A]"
          style={family ? { fontFamily: `'${family}', serif` } : undefined}
        >
          <option value="">Default del template</option>
          {esSubida && <option value="__subida__">Subida: {family}</option>}
          {categorias.map((cat) => (
            <optgroup key={cat} label={STD_FONT_CATEGORIA_LABEL[cat]}>
              {STD_FONT_CATALOG.filter((f) => f.categoria === cat).map((f) => (
                <option key={f.family} value={f.family} style={{ fontFamily: `'${f.family}', serif` }}>
                  {f.family}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <button
          type="button"
          disabled={subiendo}
          onClick={() => inputRef.current?.click()}
          className="shrink-0 px-3 py-2 rounded-xl bg-white border border-stone-300 text-xs font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-50 cursor-pointer"
        >
          {subiendo ? "Subiendo…" : "Subir fuente"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".woff2,.woff,.ttf,.otf,font/woff2,font/woff,font/ttf,font/otf"
          className="hidden"
          onChange={handleUpload}
        />
      </div>
      {error && <p className="text-[11px] text-red-600">{error}</p>}
      <p className="text-[11px] text-stone-500">
        La default del template no se borra: elegir otra solo la reemplaza en esta plantilla. Se ve al instante en la vista previa.
      </p>
    </div>
  );
}
