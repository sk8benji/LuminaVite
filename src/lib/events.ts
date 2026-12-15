import prisma from "@/lib/db";
import { Prisma } from "@prisma/client";

export type EventWithRsvps = Prisma.EventoGetPayload<{
  include: {
    rsvps: {
      orderBy: { createdAt: "desc" };
    };
    usuario: true;
    ordenesCompra: {
      orderBy: { createdAt: "desc" };
      take: 1;
    };
  };
}>;

/**
 * Normaliza un slug de URL de forma determinista:
 * 1. Decodifica caracteres URI (ej. tildes, %20, mayúsculas).
 * 2. Convierte a minúsculas estrictas.
 * 3. Elimina espacios en blanco laterales.
 */
export function normalizeSlug(rawSlug: string | null | undefined): string {
  if (!rawSlug) return "";
  try {
    return decodeURIComponent(String(rawSlug)).toLowerCase().trim();
  } catch {
    return String(rawSlug).toLowerCase().trim();
  }
}

/**
 * Normaliza una clave o token de acceso:
 * Elimina espacios en blanco y pasa a minúsculas para comparaciones insensibles a mayúsculas.
 */
export function normalizeKey(rawKey: string | null | undefined): string {
  if (!rawKey) return "";
  return String(rawKey).trim().toLowerCase();
}

// El `prisma db push` del arranque no siempre agrega columnas nuevas en
// producción (pasó con tipoPlan el 14 dic 2026: P2022 en todo Evento).
// Asegurar la columna de forma perezosa, mismo patrón que panelShortCode.
let tipoPlanEnsured = false;
let tipoPlanEnsuring: Promise<void> | null = null;

export async function ensureTipoPlanColumn(): Promise<void> {
  if (tipoPlanEnsured) return;
  if (tipoPlanEnsuring) return tipoPlanEnsuring;
  tipoPlanEnsuring = (async () => {
    try {
      await prisma.$executeRawUnsafe(
        `ALTER TABLE "Evento" ADD COLUMN IF NOT EXISTS "tipoPlan" TEXT;`
      );
      tipoPlanEnsured = true;
    } catch (err) {
      tipoPlanEnsuring = null;
      console.warn("Aviso al asegurar columna tipoPlan:", err);
    }
  })();
  return tipoPlanEnsuring;
}

/**
 * ÚNICA FUENTE DE VERDAD: Consulta un evento en PostgreSQL por slug.
 * Sin reintentos a S3 ni cachés en memoria para garantizar consistencia ACID.
 */
export async function getEventBySlug(rawSlug: string): Promise<EventWithRsvps | null> {
  const cleanSlug = normalizeSlug(rawSlug);
  if (!cleanSlug) return null;

  await ensureTipoPlanColumn();
  try {
    const evento = await prisma.evento.findUnique({
      where: { slug: cleanSlug },
      include: {
        rsvps: {
          orderBy: { createdAt: "desc" },
        },
        usuario: true,
        ordenesCompra: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!evento || evento.activo === false) {
      return null;
    }

    return evento;
  } catch (error) {
    console.error(`[DATABASE ERROR] Error al consultar evento por slug "${cleanSlug}":`, error);
    return null;
  }
}

/**
 * Verifica si una clave provista por el anfitrión coincide con el panelToken del evento.
 * Comparación determinista e insensible a mayúsculas/minúsculas.
 *
 * SECURITY: ya no existen llaves maestras hardcodeadas. Si se configura la
 * variable de entorno MASTER_PANEL_KEY, esa llave abre todos los paneles
 * (solo Abraham). Sin la variable, no hay llave maestra.
 */
export function validateEventKey(providedKey: string | null | undefined, eventPanelToken: string | null | undefined): boolean {
  const cleanProvided = normalizeKey(providedKey);
  if (!cleanProvided) return false;
  const cleanExpected = normalizeKey(eventPanelToken);

  // Llave maestra opcional solo vía variable de entorno (nunca hardcodeada)
  const masterKey = normalizeKey(
    typeof process !== "undefined" ? process.env.MASTER_PANEL_KEY : undefined
  );
  if (masterKey && cleanProvided === masterKey) {
    return true;
  }

  return Boolean(cleanExpected) && cleanProvided === cleanExpected;
}

/**
 * Devuelve una copia del evento sin campos sensibles para respuestas API.
 * JAMÁS exponer passwordHash ni datos internos del usuario en JSON público.
 */
export function stripSensitiveEventFields<T extends Record<string, any>>(
  evento: T
): Omit<T, "usuario"> {
  const { usuario, ...rest } = evento as any;
  void usuario;
  return rest;
}
