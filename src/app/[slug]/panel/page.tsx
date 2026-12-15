import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import { ensureGuestsTable } from "@/lib/guests-table";
import { normalizeKey, validateEventKey, ensureTipoPlanColumn } from "@/lib/events";
import { getMasterPanelKey } from "@/lib/auth";
import PanelView, { PanelData } from "./PanelView";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

interface PageProps {
  params: Promise<{ slug: string }> | { slug: string };
  searchParams: Promise<{ key?: string }> | { key?: string };
}

export default async function ClientMagicLinkPanelPage({
  params,
  searchParams,
}: PageProps) {
  // 1. Resuelve los parámetros asíncronamente
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const rawSlug = resolvedParams?.slug || "";
  const cleanSlug = decodeURIComponent(rawSlug).toLowerCase().trim();
  const cleanKey = (resolvedSearchParams?.key || "").trim();

  // 2. Si no hay cleanKey o no hay slug, ejecuta notFound() de inmediato
  if (!cleanSlug || !cleanKey) {
    return notFound();
  }

  // Asegurar que la tabla guests existe en PostgreSQL (evita error P2021 en producción)
  await ensureGuestsTable();

  // 3. Consulta directa a PostgreSQL con Prisma (sin cookies ni S3).
  // La autorización usa validateEventKey: panelToken del evento o
  // MASTER_PANEL_KEY (variable de entorno, nunca hardcodeada).
  const includeFull = {
    rsvps: { orderBy: { createdAt: "desc" } },
    guests: { orderBy: [{ status: "asc" }, { name: "asc" }] },
    usuario: true,
  } as const;

  async function fetchAuthorizedEvento(withGuests: boolean): Promise<any> {
    const include: any = withGuests
      ? includeFull
      : { rsvps: { orderBy: { createdAt: "desc" } }, usuario: true };
    await ensureTipoPlanColumn();
    const found = await prisma.evento.findUnique({
      where: { slug: cleanSlug },
      include,
    });
    if (!found) return null;
    if (!validateEventKey(cleanKey, (found as any).panelToken)) return null;
    if (!withGuests) (found as any).guests = [];
    return found;
  }

  let evento: any = null;

  try {
    evento = await fetchAuthorizedEvento(true);
  } catch (dbErr: any) {
    // Si la tabla no existía aún en Railway, forzar creación DDL y reintentar
    if (dbErr?.code === "P2021" || String(dbErr).includes("guests")) {
      await ensureGuestsTable();
      try {
        evento = await fetchAuthorizedEvento(true);
      } catch (retryErr) {
        console.error("Fallo tras reintento de ensureGuestsTable:", retryErr);
        // Fallback: consultar sin relación guests para no romper la carga de la página
        evento = await fetchAuthorizedEvento(false);
      }
    } else {
      throw dbErr;
    }
  }

  const masterKey = getMasterPanelKey();
  const isMaster = Boolean(
    masterKey && normalizeKey(cleanKey) === normalizeKey(masterKey)
  );

  // 4. Si evento es null, rechazo 404 inmediato
  if (!evento) {
    return notFound();
  }

  // 5. Serialización segura de fechas y datos para evitar errores de hidratación
  const serializedEvento = JSON.parse(JSON.stringify(evento));
  const rsvps = serializedEvento.rsvps || [];
  const rawGuests = serializedEvento.guests || [];
  const confirmados = rsvps.filter((r: any) => r.asistira);
  const declinados = rsvps.filter((r: any) => !r.asistira);
  const totalPases = confirmados.reduce((acc: number, r: any) => acc + (r.pases || 1), 0);

  const panelData: PanelData = {
    evento: {
      id: serializedEvento.id,
      titulo: serializedEvento.titulo,
      slug: serializedEvento.slug,
      fechaEvento: serializedEvento.fechaEvento,
      recepcionNombre: serializedEvento.recepcionNombre,
      maxPasesPorInvitado: serializedEvento.maxPasesPorInvitado,
      modalidadRsvp: serializedEvento.modalidadRsvp || "HIBRIDO",
      permitirConfirmacionTelefono: serializedEvento.permitirConfirmacionTelefono !== false,
      mostrarMesaRegalos: serializedEvento.mostrarMesaRegalos !== false,
      mostrarDressCode: serializedEvento.mostrarDressCode !== false,
      mostrarFrasePersonalizada: serializedEvento.mostrarFrasePersonalizada !== false,
      mostrarFechaPlacaHora: serializedEvento.mostrarFechaPlacaHora !== false,
      telefonoWhatsappRsvp: serializedEvento.telefonoWhatsappRsvp || "",
    },
    estadisticas: {
      totalInvitadosConfirmados: confirmados.length,
      totalPasesConfirmados: totalPases,
      totalDeclinados: declinados.length,
      totalRespuestas: rsvps.length,
      aforoTotal: serializedEvento.aforoTotal || 200,
    },
    rsvps: rsvps.map((r: any) => ({
      id: r.id,
      nombreInvitado: r.nombreInvitado,
      telefono: r.telefono,
      asistira: r.asistira,
      pases: r.pases,
      acompanantes: r.acompanantes,
      createdAt: r.createdAt,
    })),
    guests: rawGuests.map((g: any) => ({
      id: g.id,
      name: g.name,
      phone: g.phone,
      max_pax: g.maxPax,
      confirmed_pax: g.confirmedPax,
      status: g.status,
      notes: g.notes,
      fuente: g.fuente ?? null,
      fecha_registro: g.fechaRegistro ?? null,
      created_at: g.createdAt,
      updated_at: g.updatedAt,
    })),
  };

  return (
    <PanelView
      slug={cleanSlug}
      isAuthorized={true}
      initialData={panelData}
      panelKey={cleanKey}
      isMaster={isMaster}
    />
  );
}
