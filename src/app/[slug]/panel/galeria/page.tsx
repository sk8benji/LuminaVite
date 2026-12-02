import { notFound } from "next/navigation";
import { normalizeSlug, getEventBySlug, normalizeKey, validateEventKey } from "@/lib/events";
import { getMasterPanelKey } from "@/lib/auth";
import GaleriaClient from "./GaleriaClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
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

// Galería de fotos de invitados para la anfitriona: revisa TODAS las
// fotos en grande y apaga con un clic las que no deben salir en el muro
// en vivo. Misma auth que el panel: ?key= (llave del evento o master).
// Sin llave válida, 404 (igual que el panel).
export default async function GaleriaPage({ params, searchParams }: PageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const cleanSlug = normalizeSlug(resolvedParams?.slug);
  const cleanKey = (resolvedSearchParams?.key || "").trim();
  if (!cleanSlug || !cleanKey) return notFound();

  const evento = await getEventBySlug(cleanSlug);
  if (!evento) return notFound();

  const masterKey = getMasterPanelKey();
  const autorizado =
    validateEventKey(cleanKey, (evento as any).panelToken) ||
    Boolean(masterKey && normalizeKey(cleanKey) === normalizeKey(masterKey));
  if (!autorizado) return notFound();

  return (
    <GaleriaClient slug={cleanSlug} titulo={evento.titulo} panelKey={cleanKey} />
  );
}
