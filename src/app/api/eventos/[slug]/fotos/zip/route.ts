import { NextRequest, NextResponse } from "next/server";
import JSZip from "jszip";
import prisma from "@/lib/db";
import { getS3ObjectBody } from "@/lib/s3";
import { normalizeSlug, getEventBySlug, validateEventKey } from "@/lib/events";
import { getPanelCookieName, verifyPanelAuth } from "@/lib/panel-auth";
import { zipDisponible } from "@/lib/fotos-zip-disponible";

// Descargar toda la galería en un ZIP (solo anfitrión, con llave del panel).
// Tope: 500 archivos por ZIP. OJO: el ZIP se arma entero en RAM del servidor
// (streamToBuffer por archivo + generateAsync), así que 500 fotos pueden
// pesar ~1.5 GB en memoria — el ZIP por streaming sigue pendiente. Por eso
// además la descarga solo se habilita cuando el día del evento ya pasó
// (ver zipDisponible): nunca durante la fiesta.
const MAX_ZIP_FILES = 500;

async function streamToBuffer(stream: any): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as any));
  }
  return Buffer.concat(chunks);
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> | { slug: string } }
) {
  const resolvedParams = await context.params;
  const cleanSlug = normalizeSlug(resolvedParams?.slug);
  const evento = await getEventBySlug(cleanSlug);
  if (!evento) {
    return NextResponse.json({ error: "Evento no encontrado." }, { status: 404 });
  }

  const cookieName = getPanelCookieName(cleanSlug);
  const sessionCookie = req.cookies.get(cookieName)?.value;
  let ok = false;
  if (sessionCookie && (await verifyPanelAuth(cleanSlug, sessionCookie))) {
    ok = true;
  }
  if (!ok) {
    const key = new URL(req.url).searchParams.get("key")?.trim();
    if (key) ok = validateEventKey(key, evento.panelToken);
  }
  if (!ok) {
    return NextResponse.json({ error: "Acceso no autorizado al panel del anfitrión." }, { status: 401 });
  }

  // La descarga solo se habilita cuando el día del evento ya pasó: el ZIP
  // se arma en RAM y no debe correrse durante la fiesta.
  if (!zipDisponible((evento as any).fechaEvento)) {
    return NextResponse.json(
      { error: "The photo download will be available after the event date." },
      { status: 409 }
    );
  }

  const rows = await (prisma as any).fotoInvitado.findMany({
    where: { eventoId: evento.id, url: { not: "" } },
    orderBy: { createdAt: "asc" },
    take: MAX_ZIP_FILES,
  });
  if (rows.length === 0) {
    return NextResponse.json({ error: "Aún no hay fotos para descargar." }, { status: 404 });
  }

  const zip = new JSZip();
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row.fileKey) continue;
    try {
      const body = await getS3ObjectBody(row.fileKey);
      if (!body) continue;
      const buf = await streamToBuffer(body);
      const base = row.fileKey.split("/").pop()?.replace(/[^a-zA-Z0-9.-]/g, "_") || `foto-${i + 1}`;
      zip.file(`${String(i + 1).padStart(3, "0")}-${base}`, buf);
    } catch (err) {
      console.error("ZIP: no se pudo leer", row.fileKey, err);
    }
  }
  const buf = await zip.generateAsync({ type: "nodebuffer" });
  return new NextResponse(buf as any, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="fotos-${cleanSlug}.zip"`,
    },
  });
}
