import type React from "react";
import { TEXTOS_STD_DEFAULTS, type TextosStdData } from "./save-the-date-textos";

const SCALE_MAP: Record<string, number> = {
  sm: 0.85,
  md: 1,
  lg: 1.15,
  xl: 1.3,
};

function resolveScale(val: string | null | undefined): number {
  const clean = (val || "md").trim().toLowerCase();
  if (clean in SCALE_MAP) return SCALE_MAP[clean];
  const num = Number(clean);
  if (Number.isFinite(num) && num >= 0.5 && num <= 2) return num;
  return 1;
}

/** Devuelve las variables CSS de escala tipográfica global para cualquier template Save the Date. */
export function getTypographyVars(data: TextosStdData): React.CSSProperties {
  return {
    "--std-scale-title": String(resolveScale(data.fontScaleTitulo)),
    "--std-scale-sub": String(resolveScale(data.fontScaleSubtitulo)),
    "--std-scale-body": String(resolveScale(data.fontScaleTexto)),
  } as React.CSSProperties;
}

/** Convierte un valor de fondo (color hex o URL de imagen) a estilo CSS. */
export function getSectionBgStyle(
  bgValue: string | null | undefined,
  fallbackColor: string,
  imageTint = "rgba(45, 10, 18, 0.55)"
): React.CSSProperties {
  const val = (bgValue || "").trim();
  if (!val) {
    return { backgroundColor: fallbackColor };
  }
  if (val.startsWith("http") || val.startsWith("/") || val.startsWith("data:")) {
    return {
      backgroundColor: fallbackColor,
      backgroundImage: `linear-gradient(${imageTint}, ${imageTint}), url('${val}')`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  }
  return { backgroundColor: val };
}

/** Verifica si el usuario definió un fondo personalizado distinto al valor por defecto. */
export function hasCustomBg(
  bgValue: string | null | undefined,
  defaultValues: string[] = []
): boolean {
  const val = (bgValue || "").trim();
  if (!val) return false;
  return !defaultValues.some((d) => d.toLowerCase() === val.toLowerCase());
}

/** Resuelve imagen, color de overlay, opacidad (0-1) y blanco y negro para Sección 7 · Despedida. */
export function resolveDespedidaBg(
  data: TextosStdData,
  defaultColor = "#24161A"
): {
  fotoUrl: string;
  overlayColor: string;
  overlayOpacity: number;
  isGrayscale: boolean;
} {
  const bgDespedidaVal = (data.bgDespedida || "").trim();
  const isImg =
    bgDespedidaVal.startsWith("http") ||
    bgDespedidaVal.startsWith("/") ||
    bgDespedidaVal.startsWith("data:");
  const isLegacyHex = !isImg && /^#[0-9a-fA-F]{3,8}$/.test(bgDespedidaVal);

  const fotoUrl = isImg ? bgDespedidaVal : "";
  const overlayColor =
    (data.bgDespedidaColor || "").trim() ||
    (isLegacyHex ? bgDespedidaVal : defaultColor);

  const parsed = Number(
    data.bgDespedidaOpacidad ?? TEXTOS_STD_DEFAULTS.bgDespedidaOpacidad
  );
  const overlayOpacity =
    Math.min(100, Math.max(0, Number.isFinite(parsed) ? parsed : 45)) / 100;

  return {
    fotoUrl,
    overlayColor,
    overlayOpacity,
    isGrayscale: data.bgDespedidaBn === "true",
  };
}
