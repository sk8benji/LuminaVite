import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/db";
import { ensurePostgresTables } from "@/lib/init-db";
import { deleteS3Object } from "@/lib/s3";
import { normalizeSlug, getEventBySlug, validateEventKey } from "@/lib/events";
import { getPanelCookieName, verifyPanelAuth } from "@/lib/panel-auth";

// Borrar una foto del anfitrión: solo con la llave del panel (cookie o ?key=),
// igual que el PATCH del panel. Borra el registro y el objeto en S3.
async function autorizadoPanel(
  req: NextRequest,
  cleanSlug: string
): Promise<boolean> {
  const cookieName = getPanelCookieName(cleanSlug);
  const sessionCookie = req.cookies.get(cookieName)?.value;
  if (sessionCookie && (await verifyPanelAuth(cleanSlug, sessionCookie))) {
    return true;
  }
  const key = new URL(req.url).searchParams.get("key")?.trim();
  if (!key) return false;
  const evento = await getEventBySlug(cleanSlug);
  if (!evento) return false;
  return validateEventKey(key, evento.panelToken);
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ slug: string; id: string }> | { slug: string; id: string } }
) {
  const resolvedParams = await context.params;
  const cleanSlug = normalizeSlug(resolvedParams?.slug);
  const id = String(resolvedParams?.id || "");
  const evento = await getEventBySlug(cleanSlug);
  if (!evento) {
    return NextResponse.json({ error: "Evento no encontrado." }, { status: 404 });
  }
  if (!(await autorizadoPanel(req, cleanSlug))) {
    return NextResponse.json({ error: "Acceso no autorizado al panel del anfitrión." }, { status: 401 });
  }
  const row = await (prisma as any).fotoInvitado.findFirst({
    where: { id, eventoId: evento.id },
  });
  if (!row) {
    return NextResponse.json({ error: "Foto no encontrada." }, { status: 404 });
  }
  if (row.fileKey) {
    await deleteS3Object(row.fileKey);
  }
  await (prisma as any).fotoInvitado.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

// Mostrar/ocultar una foto del muro en vivo (galería del panel): misma
// auth que el DELETE (cookie del panel o ?key=). La foto sigue en el
// álbum y en el ZIP; solo deja de rotar en el muro. Se escribe con
// $executeRaw (patrón del carril): el cliente Prisma de la VM no conoce
// la columna nueva; en Railway se regenera al desplegar.
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string; id: string }> | { slug: string; id: string } }
) {
  await ensurePostgresTables();
  const resolvedParams = await context.params;
  const cleanSlug = normalizeSlug(resolvedParams?.slug);
  const id = String(resolvedParams?.id || "");
  const evento = await getEventBySlug(cleanSlug);
  if (!evento) {
    return NextResponse.json({ error: "Evento no encontrado." }, { status: 404 });
  }
  if (!(await autorizadoPanel(req, cleanSlug))) {
    return NextResponse.json({ error: "Acceso no autorizado al panel del anfitrión." }, { status: 401 });
  }
  let body: any = null;
  try {
    body = await req.json();
  } catch {
    body = null;
  }
  if (typeof body?.visibleEnMuro !== "boolean") {
    return NextResponse.json({ error: "visibleEnMuro debe ser true o false." }, { status: 400 });
  }
  const actualizadas = await prisma.$executeRaw(
    Prisma.sql`UPDATE "FotoInvitado" SET "visibleEnMuro" = ${body.visibleEnMuro} WHERE "id" = ${id} AND "eventoId" = ${evento.id}`
  );
  if (actualizadas === 0) {
    return NextResponse.json({ error: "Foto no encontrada." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, id, visibleEnMuro: body.visibleEnMuro });
}
