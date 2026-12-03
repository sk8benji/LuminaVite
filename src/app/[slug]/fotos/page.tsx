import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { normalizeSlug, getEventBySlug } from "@/lib/events";
import FotosUploadClient from "./FotosUploadClient";

export async function generateMetadata(): Promise<Metadata> {
  return {
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: {
        index: false,
        follow: false,
        noimageindex: true,
      },
    },
  };
}

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function FotosPage({
  params,
}: {
  params: Promise<{ slug: string }> | { slug: string };
}) {
  const resolvedParams = await params;
  const cleanSlug = normalizeSlug(resolvedParams?.slug);
  const evento = await getEventBySlug(cleanSlug);
  if (!evento) notFound();

  const activas = (evento as any).fotosInvitadosActivas !== false;
  if (!activas) {
    return (
      <main className="min-h-screen bg-[#FAF8F5] flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-stone-200/80 p-8 text-center space-y-3 shadow-[0_2px_16px_rgba(122,0,42,0.06)]">
          <h1 className="font-playfair text-2xl font-semibold text-stone-900">Upload photos</h1>
          <p className="text-stone-500">
            Photo upload is disabled for this event.
          </p>
          <a
            href={`/${cleanSlug}`}
            className="inline-flex items-center mt-2 px-6 h-12 rounded-full bg-[#7A002A] text-white font-semibold"
          >
            View invitation
          </a>
        </div>
      </main>
    );
  }

  return (
    <FotosUploadClient
      slug={cleanSlug}
      titulo={evento.titulo}
      // La subida abre en inglés (orden Abraham, 2 dic 2026); el invitado puede cambiar a ES con el selector.
      idiomaDefault="en"
    />
  );
}
