"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  RSVP_TEXTO_GRUPOS,
  RSVP_TEXTOS_DEFAULTS,
  parseRsvpTextos,
  type RsvpTextoKey,
  type RsvpTextosOverrides,
} from "@/lib/rsvp-textos";

/**
 * Editor de textos del RSVP (regla 11 dic 2026): el formulario y los datos
 * son los mismos; todos los textos visibles se cambian aquí, ES y EN.
 * Vacío = texto de hoy. Se usa en el editor STD (Sección 4), en el editor
 * de plantillas madre (Pre-RSVP & Módulos) y en el editor de invitaciones
 * (Sección 4 RSVP, bajo el texto del botón).
 */
export default function RsvpTextosEditor({
  value,
  onChange,
  descripcion,
}: {
  value: string | null | undefined;
  onChange: (json: string) => void;
  // Texto introductorio; sin pasar = el del STD (invitación vinculada).
  descripcion?: string;
}) {
  const overrides = parseRsvpTextos(value);
  const [abiertos, setAbiertos] = useState<Record<string, boolean>>({
    encabezado: true,
  });

  const setTexto = (key: RsvpTextoKey, lang: "es" | "en", texto: string) => {
    const next: RsvpTextosOverrides = { ...overrides };
    const entry = { ...(next[key] || {}), [lang]: texto };
    if (!entry.es?.trim() && !entry.en?.trim()) {
      delete next[key];
    } else {
      next[key] = entry;
    }
    onChange(Object.keys(next).length ? JSON.stringify(next) : "");
  };

  const personalizados = Object.keys(overrides).length;

  return (
    <div className="space-y-2">
      <p className="text-[11px] text-stone-500 leading-relaxed">
        {descripcion ??
          "El formulario y la lista de invitados son los de la invitación vinculada; aquí solo cambias los textos. Vacío = texto de hoy."}
        {personalizados > 0
          ? ` ${personalizados} texto${personalizados === 1 ? "" : "s"} personalizado${personalizados === 1 ? "" : "s"}.`
          : ""}
      </p>
      {RSVP_TEXTO_GRUPOS.map((grupo) => {
        const abierto = Boolean(abiertos[grupo.id]);
        const nGrupo = grupo.claves.filter((c) => overrides[c.key]).length;
        return (
          <div
            key={grupo.id}
            className="bg-white rounded-xl border border-stone-200 overflow-hidden"
          >
            <button
              type="button"
              onClick={() =>
                setAbiertos((prev) => ({ ...prev, [grupo.id]: !abierto }))
              }
              className="w-full flex items-center justify-between px-3 py-2.5 text-left"
            >
              <span className="text-[11px] font-bold text-stone-700">
                Textos · {grupo.titulo}
                {nGrupo > 0 && (
                  <span className="ml-1.5 text-[10px] font-semibold text-[#7A002A]">
                    ({nGrupo})
                  </span>
                )}
              </span>
              <ChevronDown
                size={14}
                className={`text-stone-400 transition-transform ${abierto ? "rotate-180" : ""}`}
              />
            </button>
            {abierto && (
              <div className="px-3 pb-3 space-y-2.5">
                {grupo.claves.map((clave) => (
                  <div key={clave.key}>
                    <label className="text-[11px] font-bold text-stone-700 block mb-1">
                      {clave.label}{" "}
                      <span className="font-medium text-stone-400 normal-case">
                        (vacío = texto de hoy)
                      </span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-stone-400 font-semibold uppercase">
                          Español (ES):
                        </span>
                        <input
                          type="text"
                          value={overrides[clave.key]?.es ?? ""}
                          onChange={(e) =>
                            setTexto(clave.key, "es", e.target.value)
                          }
                          placeholder={RSVP_TEXTOS_DEFAULTS[clave.key].es}
                          className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-amber-700 font-semibold uppercase">
                          Inglés (EN):
                        </span>
                        <input
                          type="text"
                          value={overrides[clave.key]?.en ?? ""}
                          onChange={(e) =>
                            setTexto(clave.key, "en", e.target.value)
                          }
                          placeholder={RSVP_TEXTOS_DEFAULTS[clave.key].en}
                          className="w-full px-3 py-1.5 rounded-lg border border-amber-200 text-xs font-medium text-amber-900"
                        />
                      </div>
                    </div>
                    {"ayuda" in clave && clave.ayuda && (
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        {clave.ayuda}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
