import type React from "react";
import type { TextosStdData } from "./save-the-date-textos";

/**
 * Fuentes elegibles para los templates Save the Date.
 *
 * Dos ranuras por template (campos en TEXTOS_STD_DEFAULTS):
 * - fuenteTitulo (+ fuenteTituloUrl): títulos y nombres (la script).
 * - fuenteTexto  (+ fuenteTextoUrl):  textos y etiquetas (la serif/sans).
 *
 * "" = la fuente DEFAULT del template: nunca se borra, vive como fallback
 * en el código de cada template (var(--std-font-title, 'Pinyon Script', ...)).
 * Elegir una fuente del catálogo solo pone la variable CSS encima.
 * Subir una fuente guarda el archivo en S3 y la URL en fuente*Url; el
 * nombre de familia sale del nombre del archivo.
 */

export type StdFontCategoria = "script" | "serif" | "sans";

export interface StdFontOption {
  family: string;
  categoria: StdFontCategoria;
}

/** Catálogo de Google Fonts pensado para invitaciones (script/serif/sans). */
export const STD_FONT_CATALOG: StdFontOption[] = [
  // Script (nombres y títulos)
  { family: "Great Vibes", categoria: "script" },
  { family: "Pinyon Script", categoria: "script" },
  { family: "Alex Brush", categoria: "script" },
  { family: "Allura", categoria: "script" },
  { family: "Parisienne", categoria: "script" },
  { family: "Sacramento", categoria: "script" },
  { family: "Dancing Script", categoria: "script" },
  { family: "Tangerine", categoria: "script" },
  // Serif / display (textos elegantes y etiquetas)
  { family: "Cormorant Garamond", categoria: "serif" },
  { family: "Playfair Display", categoria: "serif" },
  { family: "Cinzel", categoria: "serif" },
  { family: "Libre Baskerville", categoria: "serif" },
  { family: "Lora", categoria: "serif" },
  { family: "Marcellus", categoria: "serif" },
  { family: "Prata", categoria: "serif" },
  { family: "Bodoni Moda", categoria: "serif" },
  { family: "Italiana", categoria: "serif" },
  // Sans (textos limpios)
  { family: "Montserrat", categoria: "sans" },
  { family: "Jost", categoria: "sans" },
  { family: "Josefin Sans", categoria: "sans" },
  { family: "Raleway", categoria: "sans" },
];

export const STD_FONT_CATEGORIA_LABEL: Record<StdFontCategoria, string> = {
  script: "Script (nombres)",
  serif: "Serif (elegante)",
  sans: "Sans (limpia)",
};

const GENERIC_POR_CATEGORIA: Record<StdFontCategoria, string> = {
  script: "cursive",
  serif: "serif",
  sans: "sans-serif",
};

/** Nombre de familia seguro para interpolar en CSS (sin comillas ni símbolos). */
export function esFamiliaSegura(family: string | null | undefined): family is string {
  return typeof family === "string" && /^[A-Za-z0-9][A-Za-z0-9 \-]{0,60}$/.test(family.trim());
}

/** URL de fuente subida segura (https, sin comillas ni paréntesis). */
export function esUrlFuenteSegura(url: string | null | undefined): url is string {
  return (
    typeof url === "string" &&
    url.startsWith("https://") &&
    !/['"()\\<>\s]/.test(url) &&
    /\.(woff2|woff|ttf|otf)(\?.*)?$/i.test(url)
  );
}

function categoriaDe(family: string): StdFontCategoria | null {
  return STD_FONT_CATALOG.find((f) => f.family === family)?.categoria ?? null;
}

interface Ranura {
  family: string;
  url: string;
  generico: string;
}

function ranura(
  family: string | null | undefined,
  url: string | null | undefined,
  genericoDefault: string
): Ranura | null {
  const fam = (family || "").trim();
  if (!esFamiliaSegura(fam)) return null;
  const u = (url || "").trim();
  const cat = categoriaDe(fam);
  return {
    family: fam,
    url: esUrlFuenteSegura(u) ? u : "",
    generico: cat ? GENERIC_POR_CATEGORIA[cat] : genericoDefault,
  };
}

/**
 * Variables CSS de fuente para la raíz del template. Solo se ponen cuando
 * hay una fuente elegida; sin elección no se pone nada y manda el fallback
 * (la default del template, que nunca se borra).
 */
export function getFontVars(data: TextosStdData): React.CSSProperties {
  const vars: Record<string, string> = {};
  const titulo = ranura(data.fuenteTitulo, data.fuenteTituloUrl, "cursive");
  if (titulo) vars["--std-font-title"] = `'${titulo.family}', ${titulo.generico}`;
  const texto = ranura(data.fuenteTexto, data.fuenteTextoUrl, "serif");
  if (texto) vars["--std-font-body"] = `'${texto.family}', ${texto.generico}`;
  return vars as React.CSSProperties;
}

function formatoFuente(url: string): string {
  const ext = url.split("?")[0].split(".").pop()?.toLowerCase();
  if (ext === "woff2") return "woff2";
  if (ext === "woff") return "woff";
  if (ext === "otf") return "opentype";
  return "truetype";
}

/**
 * CSS para cargar las fuentes elegidas: @import de Google Fonts para las del
 * catálogo y @font-face para las subidas. "" si todo está en default.
 * El template lo inyecta en un <style> propio (el @import va primero).
 */
export function getFontCss(data: TextosStdData): string {
  const ranuras = [
    ranura(data.fuenteTitulo, data.fuenteTituloUrl, "cursive"),
    ranura(data.fuenteTexto, data.fuenteTextoUrl, "serif"),
  ].filter((r): r is Ranura => r !== null);

  if (ranuras.length === 0) return "";

  const imports: string[] = [];
  const faces: string[] = [];
  const vistas = new Set<string>();

  for (const r of ranuras) {
    const clave = `${r.family}|${r.url}`;
    if (vistas.has(clave)) continue;
    vistas.add(clave);
    if (r.url) {
      faces.push(
        `@font-face{font-family:'${r.family}';src:url('${r.url}') format('${formatoFuente(r.url)}');font-display:swap;}`
      );
    } else {
      const fam = r.family.replace(/ /g, "+");
      imports.push(
        `@import url('https://fonts.googleapis.com/css2?family=${fam}:ital,wght@0,400;0,600;0,700;1,400&display=swap');`
      );
    }
  }

  return [...imports, ...faces].join("\n");
}

/** Nombre de familia legible desde el nombre del archivo subido. */
export function familiaDesdeArchivo(filename: string): string {
  const base = filename.replace(/\.(woff2|woff|ttf|otf)$/i, "");
  const limpio = base
    .replace(/[-_]+/g, " ")
    .replace(/[^A-Za-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return limpio || "Fuente Personalizada";
}
