// Información del plan contratado, segura para cliente (sin SDK de Stripe).
// Los precios/nombres espejan PACKAGES en src/lib/stripe.ts y pricing.ts:
// Express $99 (sin SMS), Assisted $199 (SMS), VIP $279 (SMS + Save the Date).

export interface PlanInfo {
  id: string;
  nombre: string;
  precio: string;
  /** ¿El plan incluye SMS de confirmación al invitado? */
  sms: boolean;
  /** Qué notificaciones salen con este plan (para Ajustes del Evento). */
  notificaciones: string;
}

const PLANES: Record<string, PlanInfo> = {
  express: {
    id: "express",
    nombre: "Express Digital",
    precio: "$99",
    sms: false,
    notificaciones:
      "Sin SMS al invitado: si deja correo, le llega email con sus pases. Al anfitrión siempre le llega email por cada confirmación.",
  },
  assisted: {
    id: "assisted",
    nombre: "Assisted Digital",
    precio: "$199",
    sms: true,
    notificaciones:
      "Incluye SMS de confirmación al invitado (hasta 300) con enlaces de cómo llegar. Al anfitrión siempre le llega email por cada confirmación.",
  },
  vip: {
    id: "vip",
    nombre: "VIP All-Inclusive",
    precio: "$279",
    sms: true,
    notificaciones:
      "Incluye SMS de confirmación al invitado (hasta 400), Save the Date y álbum de fotos. Al anfitrión siempre le llega email por cada confirmación.",
  },
};

/** Planes elegibles en el selector del editor (orden de precio). */
export const PLANES_LISTA: PlanInfo[] = [PLANES.express, PLANES.assisted, PLANES.vip];

/**
 * Plan efectivo del evento: el fijado a mano por el admin (tipoPlan) manda
 * sobre el de la orden de compra (paqueteId). null si no hay ninguno.
 */
export function planEfectivoId(
  tipoPlanManual: string | null | undefined,
  paqueteOrden: string | null | undefined
): string | null {
  const manual = tipoPlanManual ? String(tipoPlanManual).toLowerCase() : "";
  if (PLANES[manual]) return manual;
  const orden = paqueteOrden ? String(paqueteOrden).toLowerCase() : "";
  return PLANES[orden] ? orden : null;
}

/** Plan del evento desde tipoPlan/paqueteId; null si no hay orden registrada. */
export function planInfo(tipoPlan: string | null | undefined): PlanInfo | null {
  if (!tipoPlan) return null;
  return PLANES[String(tipoPlan).toLowerCase()] ?? null;
}
