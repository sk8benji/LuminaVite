/**
 * Editor del Save the Date con vista previa en vivo.
 * Ruta: /dashboard/save-the-date/[slug]
 *
 * Vive bajo /dashboard/* (no bajo /save-the-date/*) porque el middleware
 * trata cualquier ruta /save-the-date como PÚBLICA en el subdominio admin.
 */
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import SaveTheDateEditor, { type StdEditorItem, type StdEventoOpcion } from "@/components/dashboard/SaveTheDateEditor";

export const dynamic = "force-dynamic";

function EditorContenido() {
  const params = useParams();
  const slug = Array.isArray(params.slug) ? params.slug[0] : (params.slug as string);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<StdEditorItem | null>(null);
  const [eventos, setEventos] = useState<StdEventoOpcion[]>([]);

  useEffect(() => {
    const cargar = async () => {
      try {
        const [stdRes, eventosRes] = await Promise.all([
          fetch(`/api/save-the-date/${slug}`),
          fetch("/api/eventos"),
        ]);
        const stdData = await stdRes.json();
        if (!stdRes.ok || stdData.error || !stdData.item) {
          throw new Error(stdData.error || "Save the Date no encontrado");
        }
        setData(stdData.item);
        if (eventosRes.ok) {
          const eventosData = await eventosRes.json();
          const lista = (eventosData.eventos || []) as StdEventoOpcion[];
          setEventos(
            lista.map((ev) => ({
              id: ev.id,
              slug: ev.slug,
              titulo: ev.titulo,
              fechaEvento: ev.fechaEvento,
              // Ajustes RSVP de la invitación (el preview del STD los usa
              // para mostrar el mismo formulario que la invitación).
              modalidadRsvp: ev.modalidadRsvp ?? null,
              telefonoWhatsappRsvp: ev.telefonoWhatsappRsvp ?? null,
              maxPasesPorInvitado: ev.maxPasesPorInvitado ?? null,
              permitirConfirmacionTelefono: ev.permitirConfirmacionTelefono ?? null,
              fechaLimiteRsvp: ev.fechaLimiteRsvp ?? null,
              rsvpFechaLimite: ev.rsvpFechaLimite ?? null,
              rsvpFechaLimiteEn: ev.rsvpFechaLimiteEn ?? null,
              rsvpTitulo: ev.rsvpTitulo ?? null,
              rsvpTituloEn: ev.rsvpTituloEn ?? null,
              rsvpSubtitulo: ev.rsvpSubtitulo ?? null,
              rsvpSubtituloEn: ev.rsvpSubtituloEn ?? null,
              rsvpTelefonoTitulo: ev.rsvpTelefonoTitulo ?? null,
              rsvpTelefonoTituloEn: ev.rsvpTelefonoTituloEn ?? null,
              ceremoniaMapUrl: ev.ceremoniaMapUrl ?? null,
              recepcionMapUrl: ev.recepcionMapUrl ?? null,
            }))
          );
        }
      } catch (err: any) {
        setError(err.message || "Error al cargar");
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [slug]);

  if (cargando) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#7A002A] mx-auto mb-3" />
          <p className="text-sm text-stone-500">Cargando editor...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center px-4">
        <div className="bg-white p-6 rounded-2xl border border-stone-200 max-w-md w-full text-center space-y-3">
          <p className="text-sm font-bold text-stone-900">No se pudo abrir el editor</p>
          <p className="text-sm text-stone-500">{error || "Save the Date no encontrado"}</p>
          <Link
            href="/dashboard?tab=savedate"
            className="inline-block px-4 py-2 rounded-xl bg-[#7A002A] text-white text-sm font-bold"
          >
            Volver al tab Save the Date
          </Link>
        </div>
      </div>
    );
  }

  return <SaveTheDateEditor slug={slug} data={data} eventos={eventos} />;
}

export default function SaveTheDateEditorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-stone-100 flex items-center justify-center">
          <p className="text-sm text-stone-500">Cargando editor...</p>
        </div>
      }
    >
      <EditorContenido />
    </Suspense>
  );
}
