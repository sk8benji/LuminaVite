"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronLeft,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Music,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  Square,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import QuinceRosadoSaveTheDate from "@/components/save-the-date/QuinceRosadoSaveTheDate";
import CoquettePinkSaveTheDate from "@/components/save-the-date/CoquettePinkSaveTheDate";
import SaveOurDateSaveTheDate from "@/components/save-the-date/SaveOurDateSaveTheDate";
import {
  ARREGLO_FOTO_DEFAULT,
  TEXTOS_STD_DEFAULTS,
  type TextoStdKey,
} from "@/lib/save-the-date-textos";
import type { SaveTheDateItem } from "./SaveTheDateManager";

// Foto del sobre abierto del demo (igual que en SaveTheDateManager).
const FOTO_SOBRE_ABIERTO_DEMO =
  "/assets/save-the-date/f291897753a9fc56f20003d177749b21.webp";

/** Formulario completo del editor (campos del modal + textos configurables). */
export type StdFormData = {
  slug: string;
  eventoId: string;
  titulo: string;
  subtitulo: string;
  subtituloEn: string;
  mensaje: string;
  mensajeEn: string;
  fechaEvento: string; // datetime-local
  fechaTextoPersonalizada: string;
  fechaTextoPersonalizadaEn: string;
  ciudad: string;
  estiloPlantilla: string;
  tituloPosicion: string; // "arriba" | "centro" | "abajo"
  arregloFotoUrl: string;
  mostrarArreglo: boolean;
  colorSobre: string;
  colorSello: string;
  fotoPortadaUrl: string;
  fotoSobreAbiertoUrl: string;
  galeriaFotosUrls: string[];
  musicaUrl: string;
  musicaTitulo: string;
  mostrarSobre: boolean;
  mostrarGaleria: boolean;
  mostrarContador: boolean;
  mostrarCalendario: boolean;
  telefonoWhatsapp: string;
  tituloCalendarioEs: string;
  tituloCalendarioEn: string;
  tituloContadorEs: string;
  tituloContadorEn: string;
} & { [K in TextoStdKey]: string };

export type StdEventoOpcion = {
  id: string;
  slug: string;
  titulo: string;
  fechaEvento: string;
  // Ajustes RSVP de la invitación principal (opcionales: sin ellos el
  // preview usa los defaults del formulario).
  modalidadRsvp?: string | null;
  telefonoWhatsappRsvp?: string | null;
  maxPasesPorInvitado?: number | null;
  permitirConfirmacionTelefono?: boolean | null;
  fechaLimiteRsvp?: string | null;
  rsvpFechaLimite?: string | null;
  rsvpFechaLimiteEn?: string | null;
  rsvpTitulo?: string | null;
  rsvpTituloEn?: string | null;
  rsvpSubtitulo?: string | null;
  rsvpSubtituloEn?: string | null;
  rsvpTelefonoTitulo?: string | null;
  rsvpTelefonoTituloEn?: string | null;
  ceremoniaMapUrl?: string | null;
  recepcionMapUrl?: string | null;
};

/** Item tal como lo devuelve GET /api/save-the-date/[slug] (fila + títulos). */
export type StdEditorItem = SaveTheDateItem & Record<string, any>;

/** Del item de la API al formulario: ?? preserva el "" (en títulos = ocultar). */
export function stdItemAForm(item: StdEditorItem): StdFormData {
  const base = {
    slug: item.slug || "",
    eventoId: item.eventoId || "",
    titulo: item.titulo || "",
    subtitulo: item.subtitulo ?? "Mis Quince Años",
    subtituloEn: item.subtituloEn ?? "My Sweet Fifteen",
    mensaje: item.mensaje ?? "",
    mensajeEn: item.mensajeEn ?? TEXTOS_STD_DEFAULTS.mensajeEn,
    fechaEvento: item.fechaEvento
      ? new Date(item.fechaEvento).toISOString().slice(0, 16)
      : "",
    fechaTextoPersonalizada: item.fechaTextoPersonalizada ?? "",
    fechaTextoPersonalizadaEn:
      item.fechaTextoPersonalizadaEn ?? TEXTOS_STD_DEFAULTS.fechaTextoPersonalizadaEn,
    ciudad: item.ciudad ?? "",
    estiloPlantilla: item.estiloPlantilla || "QUINCE_ROSADO",
    tituloPosicion:
      item.tituloPosicion === "arriba" || item.tituloPosicion === "centro"
        ? item.tituloPosicion
        : "abajo",
    arregloFotoUrl:
      item.estiloPlantilla === "SAVE_OUR_DATE" &&
      (!item.arregloFotoUrl || item.arregloFotoUrl === ARREGLO_FOTO_DEFAULT)
        ? "/assets/save-the-date/save-our-date/arreglo-couple.jpg"
        : (item.arregloFotoUrl ?? ARREGLO_FOTO_DEFAULT),
    mostrarArreglo: item.mostrarArreglo !== false,
    colorSobre: item.colorSobre || "#FFE8EE",
    colorSello: item.colorSello || "#D4AF37",
    fotoPortadaUrl: item.fotoPortadaUrl || "",
    fotoSobreAbiertoUrl: item.fotoSobreAbiertoUrl || FOTO_SOBRE_ABIERTO_DEMO,
    galeriaFotosUrls: [...(item.galeriaFotosUrls || [])],
    musicaUrl: item.musicaUrl ?? "",
    musicaTitulo: item.musicaTitulo ?? "",
    mostrarSobre: item.mostrarSobre !== false,
    mostrarGaleria: item.mostrarGaleria !== false,
    mostrarContador: item.mostrarContador !== false,
    mostrarCalendario: item.mostrarCalendario !== false,
    telefonoWhatsapp: item.telefonoWhatsapp ?? "",
    tituloCalendarioEs: item.tituloCalendarioEs ?? "RESERVA LA FECHA",
    tituloCalendarioEn: item.tituloCalendarioEn ?? "SAVE THE DATE",
    tituloContadorEs: item.tituloContadorEs ?? "Solo Faltan...",
    tituloContadorEn: item.tituloContadorEn ?? "Countdown...",
  };
  // Textos configurables: ?? default ("" se preserva: en títulos = ocultar).
  const textos = Object.fromEntries(
    (Object.keys(TEXTOS_STD_DEFAULTS) as TextoStdKey[]).map((k) => [
      k,
      item[k] ?? TEXTOS_STD_DEFAULTS[k],
    ])
  );
  return { ...base, ...textos } as StdFormData;
}

// ── Pequeños bloques de formulario ──────────────────────────────────────────

function Seccion({
  titulo,
  descripcion,
  children,
  tono,
  abiertoPorDefecto = true,
}: {
  titulo: string;
  descripcion?: string;
  children: React.ReactNode;
  tono?: "ambar" | "rosa" | "neutro";
  /** false = la sección arranca cerrada (para las largas: Fotos, Textos, Arreglo). */
  abiertoPorDefecto?: boolean;
}) {
  const [abierto, setAbierto] = useState(abiertoPorDefecto);
  const borde =
    tono === "ambar"
      ? "bg-amber-50/60 border-amber-200/80"
      : tono === "rosa"
        ? "bg-pink-50/50 border-pink-200/80"
        : "bg-white border-stone-200";
  return (
    <section className={`p-4 sm:p-5 rounded-2xl border ${borde} space-y-4 shadow-2xs`}>
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        className="w-full flex items-start justify-between gap-2 text-left"
      >
        <div>
          <h2 className="text-sm font-bold text-stone-900">{titulo}</h2>
          {descripcion && <p className="text-xs text-stone-500 mt-0.5">{descripcion}</p>}
        </div>
        <ChevronDown size={16} className={`shrink-0 text-stone-400 transition-transform mt-0.5 ${abierto ? "rotate-180" : ""}`} />
      </button>
      {abierto && children}
    </section>
  );
}

function Campo({
  label,
  value,
  onChange,
  placeholder,
  ayuda,
  type = "text",
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  ayuda?: string;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
        {label}
      </label>
      <input
        type={type}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-xs text-stone-900 focus:outline-none focus:border-[#7A002A] disabled:opacity-60"
      />
      {ayuda && <p className="text-[11px] text-stone-500 mt-1">{ayuda}</p>}
    </div>
  );
}

/** Bloque plegable dentro de una sección (textos automáticos de §8). Arranca cerrado. */
function GrupoPlegable({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50/60">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left"
      >
        <span className="text-xs font-bold text-stone-700">{titulo}</span>
        <ChevronDown size={14} className={`shrink-0 text-stone-400 transition-transform ${abierto ? "rotate-180" : ""}`} />
      </button>
      {abierto && <div className="px-3 pb-3 space-y-2">{children}</div>}
    </div>
  );
}

/** Par ES/EN para un texto configurable (título o texto de interfaz). */
function ParBilingue({
  label,
  esKey,
  enKey,
  formData,
  set,
  titulo,
  ayuda,
}: {
  label: string;
  esKey: TextoStdKey;
  enKey: TextoStdKey;
  formData: StdFormData;
  set: (patch: Partial<StdFormData>) => void;
  /** true = título: vacío lo oculta. false = interfaz: vacío vuelve al texto de hoy. */
  titulo?: boolean;
  ayuda?: string;
}) {
  return (
    <div className="bg-white p-3 rounded-xl border border-stone-200 space-y-2">
      <label className="text-[11px] font-bold text-stone-700 block">
        {label}{" "}
        <span className="font-medium text-stone-400 normal-case">
          ({titulo ? "vacío lo oculta" : "vacío = texto de hoy"})
        </span>
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div>
          <span className="text-[10px] text-stone-400 font-semibold uppercase">Español (ES):</span>
          <input
            type="text"
            value={formData[esKey]}
            onChange={(e) => set({ [esKey]: e.target.value } as Partial<StdFormData>)}
            placeholder={TEXTOS_STD_DEFAULTS[esKey]}
            className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
          />
        </div>
        <div>
          <span className="text-[10px] text-amber-700 font-semibold uppercase">Inglés (EN):</span>
          <input
            type="text"
            value={formData[enKey]}
            onChange={(e) => set({ [enKey]: e.target.value } as Partial<StdFormData>)}
            placeholder={TEXTOS_STD_DEFAULTS[enKey]}
            className="w-full px-3 py-1.5 rounded-lg border border-amber-200 text-xs font-medium text-amber-900"
          />
        </div>
      </div>
      {ayuda && <p className="text-[11px] text-stone-500">{ayuda}</p>}
    </div>
  );
}

// Grupos de textos configurables para la sección "Textos de la invitación".
const TEXTOS_SOBRE_HERO: Array<{ label: string; es: TextoStdKey; en: TextoStdKey; titulo?: boolean }> = [
  { label: "Título del sobre (script)", es: "tituloSobreEs", en: "tituloSobreEn", titulo: true },
  { label: "Botón para ver detalles", es: "verDetallesEs", en: "verDetallesEn" },
  { label: "Título del hero (solo Coquette)", es: "heroTituloEs", en: "heroTituloEn", titulo: true },
];
const TEXTOS_MUSICA_CONTADOR: Array<{ label: string; es: TextoStdKey; en: TextoStdKey; titulo?: boolean }> = [
  { label: "Música: presiona play", es: "musicaPresionaEs", en: "musicaPresionaEn" },
  { label: "Música: sonando", es: "musicaSonandoEs", en: "musicaSonandoEn" },
  { label: "Contador: días", es: "etiquetaDiasEs", en: "etiquetaDiasEn" },
  { label: "Contador: horas", es: "etiquetaHorasEs", en: "etiquetaHorasEn" },
  { label: "Contador: minutos", es: "etiquetaMinEs", en: "etiquetaMinEn" },
  { label: "Contador: segundos", es: "etiquetaSegEs", en: "etiquetaSegEn" },
];
const TEXTOS_GALERIA_DESPEDIDA: Array<{ label: string; es: TextoStdKey; en: TextoStdKey; titulo?: boolean }> = [
  { label: "Título de la galería (solo Coquette)", es: "galeriaTituloEs", en: "galeriaTituloEn", titulo: true },
  { label: "Pista de la galería (solo Coquette)", es: "galeriaPistaEs", en: "galeriaPistaEn" },
  { label: "Despedida (solo Coquette)", es: "despedidaEs", en: "despedidaEn", titulo: true },
];
export default function SaveTheDateEditor({
  slug,
  data,
  eventos,
}: {
  /** Slug de la ruta (para el PATCH; puede diferir de formData.slug si se renombra). */
  slug: string;
  data: StdEditorItem;
  eventos: StdEventoOpcion[];
}) {
  const router = useRouter();
  const [formData, setFormData] = useState<StdFormData>(() => stdItemAForm(data));
  const [guardando, setGuardando] = useState(false);
  const [guardadoEn, setGuardadoEn] = useState<Date | null>(null);
  const [cambiosSinGuardar, setCambiosSinGuardar] = useState(false);
  // Foto ampliada (lightbox) en §5/§11.
  const [fotoAmpliada, setFotoAmpliada] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [subiendoArchivo, setSubiendoArchivo] = useState<string | null>(null);
  const [montado, setMontado] = useState(false);
  useEffect(() => setMontado(true), []);

  // Si el item cambia (p. ej. tras renombrar el slug y navegar a la nueva
  // URL), el formulario se resincroniza con el item nuevo. Sin esto, el
  // useState inicial dejaría el slug viejo y el siguiente Guardar lo
  // renombraría de vuelta.
  useEffect(() => {
    setFormData(stdItemAForm(data));
    setCambiosSinGuardar(false);
    setGuardadoEn(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);
  const [reproduciendoAudio, setReproduciendoAudio] = useState(false);
  const audioDemoRef = useRef<HTMLAudioElement | null>(null);

  const set = (patch: Partial<StdFormData>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
    setCambiosSinGuardar(true);
  };

  const getPublicUrl = () => {
    // Antes del montaje se devuelve la ruta relativa para no romper la
    // hidratación (el href absoluto del cliente difiere del SSR).
    if (!montado || typeof window === "undefined") return `/save-the-date/${formData.slug}`;
    let origin = window.location.origin;
    if (window.location.host.startsWith("admin.")) {
      origin = `${window.location.protocol}//${window.location.host.replace(/^admin\./, "")}`;
    }
    return `${origin}/save-the-date/${formData.slug}`;
  };

  const toggleProbarAudio = (url: string) => {
    if (!url) return;
    if (audioDemoRef.current) {
      if (reproduciendoAudio) {
        audioDemoRef.current.pause();
        setReproduciendoAudio(false);
        return;
      }
    }
    const audio = new Audio(url);
    audioDemoRef.current = audio;
    audio.play().then(() => setReproduciendoAudio(true)).catch(() => {});
    audio.onended = () => setReproduciendoAudio(false);
  };

  const handleSubirArchivo = async (
    e: React.ChangeEvent<HTMLInputElement>,
    campo: string,
    esAudio: boolean = false
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSubiendoArchivo(campo);
    setSaveError(null);
    try {
      const folder = esAudio ? "save-the-date/audio" : "save-the-date/images";
      const presignedRes = await fetch("/api/s3/presigned-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type || (esAudio ? "audio/mpeg" : "image/jpeg"),
          folder,
          fileSize: file.size,
        }),
      });
      const presignedData = await presignedRes.json();
      if (!presignedRes.ok) throw new Error(presignedData.error || "No se pudo obtener enlace firmado de S3");
      await fetch(presignedData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (campo.startsWith("galeria-")) {
        const idx = parseInt(campo.split("-")[1], 10);
        setFormData((prev) => {
          const nuevas = [...prev.galeriaFotosUrls];
          nuevas[idx] = presignedData.fileUrl;
          return { ...prev, galeriaFotosUrls: nuevas };
        });
        setCambiosSinGuardar(true);
      } else {
        set({
          [campo]: presignedData.fileUrl,
          ...(esAudio && !formData.musicaTitulo
            ? { musicaTitulo: file.name.replace(/\.[^/.]+$/, "") }
            : {}),
        } as Partial<StdFormData>);
      }
    } catch (err: any) {
      setSaveError(err.message || "Error al subir archivo a AWS S3");
    } finally {
      setSubiendoArchivo(null);
    }
  };

  const handleSelectEvento = (eId: string) => {
    const sel = eventos.find((ev) => ev.id === eId);
    if (sel) {
      set({
        eventoId: sel.id,
        titulo: formData.titulo || sel.titulo,
        slug: formData.slug || `${sel.slug}-std`,
        fechaEvento: sel.fechaEvento
          ? new Date(sel.fechaEvento).toISOString().slice(0, 16)
          : formData.fechaEvento,
      });
    } else {
      set({ eventoId: "" });
    }
  };

  const handleGuardar = async () => {
    setGuardando(true);
    setSaveError(null);
    try {
      const res = await fetch(`/api/save-the-date/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const resData = await res.json();
      if (!res.ok || resData.error) {
        throw new Error(resData.error || "No se pudo guardar");
      }
      setGuardadoEn(new Date());
      setCambiosSinGuardar(false);
      // Si se cambió el slug, la URL del editor cambia con él.
      if (resData.item?.slug && resData.item.slug !== slug) {
        router.replace(`/dashboard/save-the-date/${resData.item.slug}`);
      }
    } catch (err: any) {
      setSaveError(err.message || "Error al procesar la solicitud");
    } finally {
      setGuardando(false);
    }
  };

  // Evento vinculado (se usa en el preview y en §6): el STD toma de la
  // invitación sus ajustes RSVP y su teléfono.
  const eventoVinculado = eventos.find((ev) => ev.id === formData.eventoId);

  // Datos para la vista previa: el template real con el formData en vivo.
  const previewData = useMemo(() => {
    const textos = Object.fromEntries(
      (Object.keys(TEXTOS_STD_DEFAULTS) as TextoStdKey[]).map((k) => [k, formData[k]])
    );
    return {
      slug: formData.slug,
      titulo: formData.titulo,
      subtitulo: formData.subtitulo,
      subtituloEn: formData.subtituloEn,
      mensaje: formData.mensaje,
      fechaEvento: formData.fechaEvento
        ? new Date(formData.fechaEvento)
        : new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
      fechaTextoPersonalizada: formData.fechaTextoPersonalizada,
      ciudad: formData.ciudad,
      estiloPlantilla: formData.estiloPlantilla,
      tituloPosicion: formData.tituloPosicion,
      arregloFotoUrl: formData.arregloFotoUrl,
      mostrarArreglo: formData.mostrarArreglo,
      colorSobre: formData.colorSobre,
      colorSello: formData.colorSello,
      fotoPortadaUrl: formData.fotoPortadaUrl,
      fotoSobreAbiertoUrl: formData.fotoSobreAbiertoUrl,
      galeriaFotosUrls: formData.galeriaFotosUrls,
      musicaUrl: formData.musicaUrl,
      musicaTitulo: formData.musicaTitulo,
      mostrarSobre: formData.mostrarSobre,
      mostrarGaleria: formData.mostrarGaleria,
      mostrarContador: formData.mostrarContador,
      mostrarCalendario: formData.mostrarCalendario,
      // Teléfono para confirmar por teléfono: manda el de la invitación
      // vinculada; el propio del STD solo es respaldo.
      telefonoWhatsapp: eventoVinculado?.telefonoWhatsappRsvp || formData.telefonoWhatsapp,
      // Slug del evento vinculado: el preview muestra el formulario RSVP
      // (en modo preview, sin enviar nada).
      eventoSlug: eventos.find((ev) => ev.id === formData.eventoId)?.slug ?? null,
      // Ajustes RSVP del evento vinculado (lo que está en la invitación).
      eventoModalidadRsvp: eventoVinculado?.modalidadRsvp ?? null,
      eventoMaxPases: eventoVinculado?.maxPasesPorInvitado ?? null,
      eventoPermitirTelefono: eventoVinculado?.permitirConfirmacionTelefono ?? null,
      eventoFechaLimiteRsvp: eventoVinculado?.fechaLimiteRsvp ?? null,
      eventoRsvpFechaLimite: eventoVinculado?.rsvpFechaLimite ?? null,
      eventoRsvpFechaLimiteEn: eventoVinculado?.rsvpFechaLimiteEn ?? null,
      eventoRsvpTitulo: eventoVinculado?.rsvpTitulo ?? null,
      eventoRsvpTituloEn: eventoVinculado?.rsvpTituloEn ?? null,
      eventoRsvpSubtitulo: eventoVinculado?.rsvpSubtitulo ?? null,
      eventoRsvpSubtituloEn: eventoVinculado?.rsvpSubtituloEn ?? null,
      eventoRsvpTelefonoTitulo: eventoVinculado?.rsvpTelefonoTitulo ?? null,
      eventoRsvpTelefonoTituloEn: eventoVinculado?.rsvpTelefonoTituloEn ?? null,
      eventoCeremoniaMapUrl: eventoVinculado?.ceremoniaMapUrl ?? null,
      eventoRecepcionMapUrl: eventoVinculado?.recepcionMapUrl ?? null,
      tituloCalendarioEs: formData.tituloCalendarioEs,
      tituloCalendarioEn: formData.tituloCalendarioEn,
      tituloContadorEs: formData.tituloContadorEs,
      tituloContadorEn: formData.tituloContadorEn,
      ...textos,
    };
  }, [formData, eventos]);

  const esCoquette = formData.estiloPlantilla === "COQUETTE_PINK";
  const esSaveOurDate = formData.estiloPlantilla === "SAVE_OUR_DATE";
  const nombrePlantillaLabel = esSaveOurDate
    ? "Save Our Date"
    : esCoquette
      ? "Coquette Pink"
      : "Quince Rosado";
  return (
    <div className="min-h-screen bg-stone-100">
      {/* Barra superior */}
      <div className="sticky top-0 z-40 bg-white border-b border-stone-200">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/dashboard?tab=savedate"
              className="shrink-0 flex items-center gap-1 text-xs font-semibold text-stone-600 hover:text-[#7A002A] px-2 py-1.5 rounded-lg hover:bg-stone-100"
            >
              <ChevronLeft size={16} /> <span className="hidden sm:inline">Volver</span>
            </Link>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-stone-900 truncate">
                Editar Save the Date: {formData.titulo || "Sin título"}
              </h1>
              <p className="text-[11px] text-stone-500 truncate">
                /save-the-date/{formData.slug} · {nombrePlantillaLabel}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className={`hidden md:inline text-[11px] ${cambiosSinGuardar ? "text-amber-600 font-semibold" : "text-stone-400"}`}>
              {cambiosSinGuardar
                ? "Cambios sin guardar"
                : guardadoEn
                  ? `Guardado ${guardadoEn.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`
                  : ""}
            </span>
            <a
              href={getPublicUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              <ExternalLink size={13} /> <span className="hidden sm:inline">Ver en vivo</span>
            </a>
            <button
              onClick={handleGuardar}
              disabled={guardando}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7A002A] text-white text-xs font-bold hover:bg-[#5C001F] disabled:opacity-50 shadow-md"
            >
              {guardando ? <RefreshCw size={14} className="animate-spin" /> : <Check size={14} />}
              Guardar Cambios
            </button>
          </div>
        </div>
      </div>

      {saveError && (
        <div className="max-w-[1440px] mx-auto px-3 sm:px-4 pt-4">
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" /> {saveError}
          </div>
        </div>
      )}

      <div className="max-w-[1440px] mx-auto px-3 sm:px-4 py-5 grid lg:grid-cols-[minmax(0,1fr)_430px] gap-6 items-start">
        {/* ── Formulario (izquierda) ── */}
        <div className="space-y-5 min-w-0">
          <Seccion titulo="§0 · Plantilla Visual" descripcion="Elige el diseño del Save the Date. La vista previa cambia al instante." tono="ambar">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-stone-700 uppercase tracking-wider">Plantilla:</span>
              <select
                value={formData.estiloPlantilla}
                onChange={(e) => {
                  const next = e.target.value;
                  if (
                    next === "SAVE_OUR_DATE" &&
                    (!formData.arregloFotoUrl || formData.arregloFotoUrl === ARREGLO_FOTO_DEFAULT)
                  ) {
                    set({
                      estiloPlantilla: next,
                      arregloFotoUrl: "/assets/save-the-date/save-our-date/arreglo-couple.jpg",
                    });
                  } else {
                    set({ estiloPlantilla: next });
                  }
                }}
                className="px-4 py-2 rounded-xl border-2 border-amber-400 bg-white text-xs font-bold text-stone-900 focus:outline-none focus:border-[#7A002A]"
              >
                <option value="QUINCE_ROSADO">Quince Rosado (Rosa Clásico)</option>
                <option value="COQUETTE_PINK">Coquette Pink</option>
                <option value="SAVE_OUR_DATE">Save Our Date (Borgoña & Lacre)</option>
              </select>
            </div>
            <div className="flex items-center gap-2 flex-wrap mt-3">
              <span className="text-xs font-bold text-stone-700 uppercase tracking-wider">Posición del título:</span>
              <select
                value={formData.tituloPosicion}
                onChange={(e) => set({ tituloPosicion: e.target.value })}
                className="px-4 py-2 rounded-xl border-2 border-amber-400 bg-white text-xs font-bold text-stone-900 focus:outline-none focus:border-[#7A002A]"
              >
                <option value="arriba">Arriba</option>
                <option value="centro">Centro</option>
                <option value="abajo">Abajo</option>
              </select>
              <span className="text-[11px] text-stone-500">
                Dónde va el bloque &ldquo;Save the Date&rdquo; + nombre sobre la foto al abrir el sobre. Solo en Coquette Pink: en Quince Rosado el nombre va dentro de la tarjeta del sobre.
              </span>
            </div>
          </Seccion>

          <Seccion titulo="§1 · Vinculación" descripcion="¿De qué invitación es este Save the Date? (opcional)">
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                Evento / Invitación Vinculada:
              </label>
              <select
                value={formData.eventoId}
                onChange={(e) => handleSelectEvento(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-xs text-stone-900 focus:outline-none focus:border-[#7A002A]"
              >
                <option value="">-- Sin invitación vinculada --</option>
                {eventos.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.titulo} — {ev.slug}
                  </option>
                ))}
              </select>
            </div>
          </Seccion>

          {esSaveOurDate ? (
            <>
              <Seccion titulo="General · Enlace y Música" descripcion="URL pública, ciudad y canción de fondo.">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Campo
                    label="Enlace Personalizado (Slug) *"
                    value={formData.slug}
                    onChange={(v) => set({ slug: v })}
                    placeholder="mi-save-our-date"
                    disabled={formData.slug === "demo"}
                    ayuda={"URL: /save-the-date/" + (formData.slug || "…")}
                  />
                  <Campo label="Ciudad / Ubicación" value={formData.ciudad} onChange={(v) => set({ ciudad: v })} placeholder="Ej. Los Angeles, California" />
                  <Campo label="Título de la Canción" value={formData.musicaTitulo} onChange={(v) => set({ musicaTitulo: v })} placeholder="Ej. A Thousand Years (Instrumental)" />
                  <Campo label="URL del Audio (MP3)" value={formData.musicaUrl} onChange={(v) => set({ musicaUrl: v })} placeholder="https://…" />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <label className="flex items-center gap-2 px-4 py-2.5 bg-[#7A002A] text-white rounded-xl cursor-pointer text-xs font-bold hover:bg-[#5C001F] transition-colors">
                    <Upload size={14} />
                    {subiendoArchivo === "musicaUrl" ? "Subiendo..." : "Subir MP3"}
                    <input type="file" accept="audio/*" className="hidden" onChange={(e) => handleSubirArchivo(e, "musicaUrl", true)} />
                  </label>
                  {formData.musicaUrl && (
                    <button
                      type="button"
                      onClick={() => toggleProbarAudio(formData.musicaUrl)}
                      className="flex items-center gap-2 px-4 py-2.5 bg-white border border-stone-300 rounded-xl text-xs font-bold text-stone-700 hover:bg-stone-50"
                    >
                      {reproduciendoAudio ? <Square size={14} /> : <Play size={14} />}
                      {reproduciendoAudio ? "Detener prueba" : "Probar Audio"}
                    </button>
                  )}
                </div>
              </Seccion>

              {/* SOBRE INICIAL */}
              <Seccion titulo="Sobre Inicial" descripcion="Portada con sello de lacre que abre la invitación.">
                <label className="flex items-center justify-between bg-stone-50 px-3.5 py-2.5 rounded-xl border border-stone-200 cursor-pointer">
                  <span className="text-xs font-bold text-stone-800">Mostrar Sobre Inicial (On / Off)</span>
                  <input
                    type="checkbox"
                    checked={formData.mostrarSobre}
                    onChange={(e) => set({ mostrarSobre: e.target.checked })}
                    className="w-4 h-4 rounded accent-[#7A002A]"
                  />
                </label>
                <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 space-y-1.5">
                  <label className="block text-[11px] font-bold text-stone-700">Background del Sobre (Color o Imagen)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(formData.bgSobre || "") ? formData.bgSobre : "#4A1420"}
                      onChange={(e) => set({ bgSobre: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer border border-stone-200 shrink-0"
                    />
                    <input
                      type="text"
                      value={formData.bgSobre ?? ""}
                      onChange={(e) => set({ bgSobre: e.target.value })}
                      placeholder="#4A1420 o https://..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-mono bg-white"
                    />
                    <label className="px-2.5 py-1.5 rounded-lg bg-stone-200 hover:bg-stone-300 text-[10px] font-bold text-stone-800 cursor-pointer shrink-0">
                      Subir
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSubirArchivo(e, "bgSobre")} />
                    </label>
                  </div>
                </div>
                <ParBilingue label="Subtítulo superior" esKey="subtituloSobreEs" enKey="subtituloSobreEn" formData={formData} set={set} titulo />
                <ParBilingue label="Título principal del sobre" esKey="tituloSobreEs" enKey="tituloSobreEn" formData={formData} set={set} titulo />
                <ParBilingue label="Texto inferior para abrir" esKey="abrirInvitacionEs" enKey="abrirInvitacionEn" formData={formData} set={set} />
              </Seccion>

              {/* SECCIÓN 1: PRINCIPAL */}
              <Seccion titulo="Sección 1 · Principal (Hero)" descripcion="Foto principal y nombre de la festejada o pareja.">
                <label className="flex items-center justify-between bg-stone-50 px-3.5 py-2.5 rounded-xl border border-stone-200 cursor-pointer">
                  <span className="text-xs font-bold text-stone-800">Mostrar Sección 1 · Principal (On / Off)</span>
                  <input
                    type="checkbox"
                    checked={formData.mostrarHero !== "false"}
                    onChange={(e) => set({ mostrarHero: e.target.checked ? "true" : "false" })}
                    className="w-4 h-4 rounded accent-[#7A002A]"
                  />
                </label>
                <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 space-y-1.5">
                  <label className="block text-[11px] font-bold text-stone-700">Background Sección 1 (Color o Imagen)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(formData.bgHero || "") ? formData.bgHero : "#43131E"}
                      onChange={(e) => set({ bgHero: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer border border-stone-200 shrink-0"
                    />
                    <input
                      type="text"
                      value={formData.bgHero ?? ""}
                      onChange={(e) => set({ bgHero: e.target.value })}
                      placeholder="#43131E o https://..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-mono bg-white"
                    />
                    <label className="px-2.5 py-1.5 rounded-lg bg-stone-200 hover:bg-stone-300 text-[10px] font-bold text-stone-800 cursor-pointer shrink-0">
                      Subir
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSubirArchivo(e, "bgHero")} />
                    </label>
                  </div>
                </div>
                <Campo label="Nombre(s) *" value={formData.titulo} onChange={(v) => set({ titulo: v })} placeholder="Ej. Emma Johnson" />
                <ParBilingue label="Título sobre el nombre" esKey="heroTituloEs" enKey="heroTituloEn" formData={formData} set={set} titulo />
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                    Foto Principal (Hero)
                  </label>
                  {formData.fotoSobreAbiertoUrl ? (
                    <div
                      className="relative w-28 rounded-xl overflow-hidden border border-stone-200 cursor-pointer"
                      onClick={() => setFotoAmpliada(formData.fotoSobreAbiertoUrl)}
                    >
                      <img src={formData.fotoSobreAbiertoUrl} alt="Principal" className="w-full aspect-[9/16] object-cover" />
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); set({ fotoSobreAbiertoUrl: "" }); }}
                        className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full hover:bg-red-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-stone-300 rounded-xl cursor-pointer hover:border-[#7A002A] hover:bg-stone-50">
                      <ImageIcon size={24} className="text-stone-400" />
                      <span className="text-[11px] text-stone-500 mt-1">Subir foto principal</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSubirArchivo(e, "fotoSobreAbiertoUrl")} />
                    </label>
                  )}
                </div>
              </Seccion>

              {/* SECCIÓN 2: GALERÍA DE FOTOS */}
              <Seccion titulo="Sección 2 · Galería de Fotos" descripcion="Tira horizontal de fotos con título ES/EN." abiertoPorDefecto={false}>
                <label className="flex items-center justify-between bg-stone-50 px-3.5 py-2.5 rounded-xl border border-stone-200 cursor-pointer">
                  <span className="text-xs font-bold text-stone-800">Mostrar Sección 2 · Galería (On / Off)</span>
                  <input
                    type="checkbox"
                    checked={formData.mostrarGaleria}
                    onChange={(e) => set({ mostrarGaleria: e.target.checked })}
                    className="w-4 h-4 rounded accent-[#7A002A]"
                  />
                </label>
                <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 space-y-1.5">
                  <label className="block text-[11px] font-bold text-stone-700">Background Sección 2 (Color o Imagen)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(formData.bgGaleria || "") ? formData.bgGaleria : "#43131E"}
                      onChange={(e) => set({ bgGaleria: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer border border-stone-200 shrink-0"
                    />
                    <input
                      type="text"
                      value={formData.bgGaleria ?? ""}
                      onChange={(e) => set({ bgGaleria: e.target.value })}
                      placeholder="#43131E o https://..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-mono bg-white"
                    />
                    <label className="px-2.5 py-1.5 rounded-lg bg-stone-200 hover:bg-stone-300 text-[10px] font-bold text-stone-800 cursor-pointer shrink-0">
                      Subir
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSubirArchivo(e, "bgGaleria")} />
                    </label>
                  </div>
                </div>
                <ParBilingue label="Título de la galería" esKey="galeriaTituloEs" enKey="galeriaTituloEn" formData={formData} set={set} titulo />
                <ParBilingue label="Pista deslizar (cuando hay más de 2)" esKey="galeriaPistaEs" enKey="galeriaPistaEn" formData={formData} set={set} />
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                    Fotos ({formData.galeriaFotosUrls.length})
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {formData.galeriaFotosUrls.map((url, idx) => (
                      <div key={idx} className="relative w-24 h-24 shrink-0">
                        <img src={url} alt={`Galería ${idx + 1}`} className="w-full h-full object-cover rounded-xl border border-stone-200" />
                        <div className="absolute bottom-1 right-1 flex gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setFormData((prev) => {
                                const nuevas = [...prev.galeriaFotosUrls];
                                nuevas.splice(idx, 1);
                                return { ...prev, galeriaFotosUrls: nuevas };
                              });
                              setCambiosSinGuardar(true);
                            }}
                            className="bg-black/60 text-white p-1 rounded-full hover:bg-red-600"
                          >
                            <Trash2 size={12} />
                          </button>
                          <label className="bg-black/60 text-white p-1 rounded-full hover:bg-[#7A002A] cursor-pointer">
                            <RefreshCw size={12} />
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSubirArchivo(e, `galeria-${idx}`)} />
                          </label>
                        </div>
                      </div>
                    ))}
                    <label className="w-24 h-24 flex flex-col items-center justify-center border-2 border-dashed border-stone-300 rounded-xl cursor-pointer hover:border-[#7A002A] hover:bg-stone-50 text-stone-500">
                      <Plus size={18} />
                      <span className="text-[10px] font-bold mt-1">Agregar</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleSubirArchivo(e, `galeria-${formData.galeriaFotosUrls.length}`)}
                      />
                    </label>
                  </div>
                </div>
              </Seccion>

              {/* SECCIÓN 3: CALENDARIO */}
              <Seccion titulo="Sección 3 · Calendario" descripcion="Fecha del evento, título y botones para agendar." abiertoPorDefecto={false}>
                <label className="flex items-center justify-between bg-stone-50 px-3.5 py-2.5 rounded-xl border border-stone-200 cursor-pointer">
                  <span className="text-xs font-bold text-stone-800">Mostrar Sección 3 · Calendario (On / Off)</span>
                  <input
                    type="checkbox"
                    checked={formData.mostrarCalendario}
                    onChange={(e) => set({ mostrarCalendario: e.target.checked })}
                    className="w-4 h-4 rounded accent-[#7A002A]"
                  />
                </label>
                <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 space-y-1.5">
                  <label className="block text-[11px] font-bold text-stone-700">Background Sección 3 (Color o Imagen)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(formData.bgCalendario || "") ? formData.bgCalendario : "#43131E"}
                      onChange={(e) => set({ bgCalendario: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer border border-stone-200 shrink-0"
                    />
                    <input
                      type="text"
                      value={formData.bgCalendario ?? ""}
                      onChange={(e) => set({ bgCalendario: e.target.value })}
                      placeholder="#43131E o https://..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-mono bg-white"
                    />
                    <label className="px-2.5 py-1.5 rounded-lg bg-stone-200 hover:bg-stone-300 text-[10px] font-bold text-stone-800 cursor-pointer shrink-0">
                      Subir
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSubirArchivo(e, "bgCalendario")} />
                    </label>
                  </div>
                </div>
                <Campo
                  label="Fecha y Hora del Evento *"
                  type="datetime-local"
                  value={formData.fechaEvento}
                  onChange={(v) => set({ fechaEvento: v })}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Campo label="Título Calendario (ES)" value={formData.tituloCalendarioEs} onChange={(v) => set({ tituloCalendarioEs: v })} placeholder="RESERVA LA FECHA" />
                  <Campo label="Título Calendario (EN)" value={formData.tituloCalendarioEn} onChange={(v) => set({ tituloCalendarioEn: v })} placeholder="SAVE OUR DATE" />
                </div>
                <ParBilingue label="Descripción al guardar en calendario" esKey="descripcionCalendarioEs" enKey="descripcionCalendarioEn" formData={formData} set={set} />
              </Seccion>

              {/* SECCIÓN 4: RSVP (CONECTADO A LA INVITACIÓN) */}
              <Seccion titulo="Sección 4 · RSVP (Invitación Vinculada)" descripcion="Usa el mismo formulario y lista de invitados de la invitación vinculada." abiertoPorDefecto={false}>
                <label className="flex items-center justify-between bg-stone-50 px-3.5 py-2.5 rounded-xl border border-stone-200 cursor-pointer">
                  <span className="text-xs font-bold text-stone-800">Mostrar Sección RSVP (On / Off)</span>
                  <input
                    type="checkbox"
                    checked={formData.mostrarRsvp !== "false"}
                    onChange={(e) => set({ mostrarRsvp: e.target.checked ? "true" : "false" })}
                    className="w-4 h-4 rounded accent-[#7A002A]"
                  />
                </label>
                <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 space-y-1.5">
                  <label className="block text-[11px] font-bold text-stone-700">Background Sección RSVP (Color o Imagen)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(formData.bgPreRsvp || "") ? formData.bgPreRsvp : "#43131E"}
                      onChange={(e) => set({ bgPreRsvp: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer border border-stone-200 shrink-0"
                    />
                    <input
                      type="text"
                      value={formData.bgPreRsvp ?? ""}
                      onChange={(e) => set({ bgPreRsvp: e.target.value })}
                      placeholder="#43131E o https://..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-mono bg-white"
                    />
                    <label className="px-2.5 py-1.5 rounded-lg bg-stone-200 hover:bg-stone-300 text-[10px] font-bold text-stone-800 cursor-pointer shrink-0">
                      Subir
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSubirArchivo(e, "bgPreRsvp")} />
                    </label>
                  </div>
                </div>
                <Campo
                  label="Teléfono / WhatsApp (respaldo si no hay invitación vinculada)"
                  value={formData.telefonoWhatsapp}
                  onChange={(v) => set({ telefonoWhatsapp: v })}
                  disabled={Boolean(eventoVinculado?.telefonoWhatsappRsvp)}
                />
              </Seccion>

              {/* SECCIÓN 5: ARREGLO */}
              <Seccion titulo="Sección 5 · Arreglo (Foto)" descripcion="Foto divisora entre el calendario y la cuenta regresiva." abiertoPorDefecto={false}>
                <label className="flex items-center justify-between bg-stone-50 px-3.5 py-2.5 rounded-xl border border-stone-200 cursor-pointer">
                  <span className="text-xs font-bold text-stone-800">Mostrar Sección 5 · Arreglo (On / Off)</span>
                  <input
                    type="checkbox"
                    checked={formData.mostrarArreglo}
                    onChange={(e) => set({ mostrarArreglo: e.target.checked })}
                    className="w-4 h-4 rounded accent-[#7A002A]"
                  />
                </label>
                <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 space-y-1.5">
                  <label className="block text-[11px] font-bold text-stone-700">Background Sección 5 (Color o Imagen)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(formData.bgArreglo || "") ? formData.bgArreglo : "#43131E"}
                      onChange={(e) => set({ bgArreglo: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer border border-stone-200 shrink-0"
                    />
                    <input
                      type="text"
                      value={formData.bgArreglo ?? ""}
                      onChange={(e) => set({ bgArreglo: e.target.value })}
                      placeholder="#43131E o https://..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-mono bg-white"
                    />
                    <label className="px-2.5 py-1.5 rounded-lg bg-stone-200 hover:bg-stone-300 text-[10px] font-bold text-stone-800 cursor-pointer shrink-0">
                      Subir
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSubirArchivo(e, "bgArreglo")} />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">Foto del Arreglo</label>
                  {formData.arregloFotoUrl ? (
                    <div
                      className="relative w-28 rounded-xl overflow-hidden border border-stone-200 cursor-pointer"
                      onClick={() => setFotoAmpliada(formData.arregloFotoUrl)}
                    >
                      <img src={formData.arregloFotoUrl} alt="Arreglo" className="w-full aspect-[4/5] object-cover" />
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); set({ arregloFotoUrl: "" }); }}
                        className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full hover:bg-red-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-stone-300 rounded-xl cursor-pointer hover:border-[#7A002A] hover:bg-stone-50">
                      <ImageIcon size={24} className="text-stone-400" />
                      <span className="text-[11px] text-stone-500 mt-1">Subir foto del arreglo</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSubirArchivo(e, "arregloFotoUrl")} />
                    </label>
                  )}
                  <div className="mt-2.5">
                    <p className="text-[11px] font-bold text-stone-600 mb-1.5">Elegir del folder de assets (Save Our Date):</p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { url: "/assets/save-the-date/save-our-date/arreglo-couple.jpg", label: "Pareja B&N" },
                        { url: "/assets/save-the-date/save-our-date/hero-couple.jpg", label: "Traje Borgoña" },
                      ].map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => set({ arregloFotoUrl: preset.url })}
                          className={`relative w-16 rounded-lg overflow-hidden border-2 transition cursor-pointer ${
                            formData.arregloFotoUrl === preset.url
                              ? "border-[#7A002A] ring-2 ring-[#7A002A]/30"
                              : "border-stone-200 hover:border-stone-400"
                          }`}
                          title={preset.label}
                        >
                          <img src={preset.url} alt={preset.label} className="w-full aspect-[4/5] object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Seccion>

              {/* SECCIÓN 6: COUNTDOWN */}
              <Seccion titulo="Sección 6 · Countdown" descripcion="Cuenta regresiva en vivo y textos ES/EN." abiertoPorDefecto={false}>
                <label className="flex items-center justify-between bg-stone-50 px-3.5 py-2.5 rounded-xl border border-stone-200 cursor-pointer">
                  <span className="text-xs font-bold text-stone-800">Mostrar Sección 6 · Countdown (On / Off)</span>
                  <input
                    type="checkbox"
                    checked={formData.mostrarContador}
                    onChange={(e) => set({ mostrarContador: e.target.checked })}
                    className="w-4 h-4 rounded accent-[#7A002A]"
                  />
                </label>
                <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 space-y-1.5">
                  <label className="block text-[11px] font-bold text-stone-700">Background Sección 6 (Color o Imagen)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(formData.bgContador || "") ? formData.bgContador : "#43131E"}
                      onChange={(e) => set({ bgContador: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer border border-stone-200 shrink-0"
                    />
                    <input
                      type="text"
                      value={formData.bgContador ?? ""}
                      onChange={(e) => set({ bgContador: e.target.value })}
                      placeholder="#43131E o https://..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-mono bg-white"
                    />
                    <label className="px-2.5 py-1.5 rounded-lg bg-stone-200 hover:bg-stone-300 text-[10px] font-bold text-stone-800 cursor-pointer shrink-0">
                      Subir
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSubirArchivo(e, "bgContador")} />
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Campo label="Título Countdown (ES)" value={formData.tituloContadorEs} onChange={(v) => set({ tituloContadorEs: v })} placeholder="Esperamos verte ahí" />
                  <Campo label="Título Countdown (EN)" value={formData.tituloContadorEn} onChange={(v) => set({ tituloContadorEn: v })} placeholder="We hope to see you there" />
                </div>
                <ParBilingue label="Texto invitación formal (debajo del reloj)" esKey="invitacionFormalEs" enKey="invitacionFormalEn" formData={formData} set={set} />
                <ParBilingue label="Botón ir a confirmar" esKey="compartirDireccionEs" enKey="compartirDireccionEn" formData={formData} set={set} />
                <GrupoPlegable titulo="Etiquetas de Días, Horas, Min y Seg (ES/EN)">
                  <ParBilingue label="Días" esKey="etiquetaDiasEs" enKey="etiquetaDiasEn" formData={formData} set={set} />
                  <ParBilingue label="Horas" esKey="etiquetaHorasEs" enKey="etiquetaHorasEn" formData={formData} set={set} />
                  <ParBilingue label="Minutos" esKey="etiquetaMinEs" enKey="etiquetaMinEn" formData={formData} set={set} />
                  <ParBilingue label="Segundos" esKey="etiquetaSegEs" enKey="etiquetaSegEn" formData={formData} set={set} />
                </GrupoPlegable>
              </Seccion>

              {/* SECCIÓN 7: DESPEDIDA */}
              <Seccion titulo="Sección 7 · Despedida" descripcion="Foto de cierre, frase en script y botón volver arriba." abiertoPorDefecto={false}>
                <label className="flex items-center justify-between bg-stone-50 px-3.5 py-2.5 rounded-xl border border-stone-200 cursor-pointer">
                  <span className="text-xs font-bold text-stone-800">Mostrar Sección 7 · Despedida (On / Off)</span>
                  <input
                    type="checkbox"
                    checked={formData.mostrarDespedida !== "false"}
                    onChange={(e) => set({ mostrarDespedida: e.target.checked ? "true" : "false" })}
                    className="w-4 h-4 rounded accent-[#7A002A]"
                  />
                </label>
                <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Imagen de Fondo Sección 7</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={formData.bgDespedida ?? ""}
                        onChange={(e) => set({ bgDespedida: e.target.value })}
                        placeholder="URL de imagen (vacío = solo color)"
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-mono bg-white"
                      />
                      {formData.bgDespedida && (
                        <button
                          type="button"
                          onClick={() => set({ bgDespedida: "" })}
                          title="Quitar imagen"
                          className="px-2 py-1.5 rounded-lg bg-stone-200 hover:bg-stone-300 text-[10px] font-bold text-stone-700 cursor-pointer shrink-0"
                        >
                          ✕
                        </button>
                      )}
                      <label className="px-2.5 py-1.5 rounded-lg bg-stone-200 hover:bg-stone-300 text-[10px] font-bold text-stone-800 cursor-pointer shrink-0">
                        Subir
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSubirArchivo(e, "bgDespedida")} />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Color de Fondo / Difuminado</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={/^#[0-9a-fA-F]{6}$/.test(formData.bgDespedidaColor || "") ? formData.bgDespedidaColor : "#24161A"}
                        onChange={(e) => set({ bgDespedidaColor: e.target.value })}
                        className="w-8 h-8 rounded cursor-pointer border border-stone-200 shrink-0"
                      />
                      <input
                        type="text"
                        value={formData.bgDespedidaColor ?? "#24161A"}
                        onChange={(e) => set({ bgDespedidaColor: e.target.value })}
                        placeholder="#24161A"
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-mono bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-stone-700">Opacidad del Color</label>
                      <span className="text-[11px] font-mono font-bold text-stone-700">
                        {formData.bgDespedidaOpacidad ?? "45"}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={Number(formData.bgDespedidaOpacidad ?? 45)}
                      onChange={(e) => set({ bgDespedidaOpacidad: e.target.value })}
                      className="w-full accent-[#7A002A] cursor-pointer"
                    />
                    <p className="text-[10px] text-stone-500 mt-0.5">
                      0% = solo imagen · 100% = solo color sólido
                    </p>
                  </div>

                  <label className="flex items-center justify-between pt-1 border-t border-stone-200 cursor-pointer">
                    <span className="text-[11px] font-bold text-stone-700">Imagen en Blanco y Negro (On / Off)</span>
                    <input
                      type="checkbox"
                      checked={formData.bgDespedidaBn === "true"}
                      onChange={(e) => set({ bgDespedidaBn: e.target.checked ? "true" : "false" })}
                      className="w-4 h-4 rounded accent-[#7A002A]"
                    />
                  </label>
                </div>
                <ParBilingue label="Etiqueta superior (ej. WITH LOVE)" esKey="despedidaLabelEs" enKey="despedidaLabelEn" formData={formData} set={set} titulo />
                <ParBilingue label="Texto o nombre en script" esKey="despedidaEs" enKey="despedidaEn" formData={formData} set={set} titulo />
                <ParBilingue label="Botón volver arriba" esKey="volverArribaEs" enKey="volverArribaEn" formData={formData} set={set} />
              </Seccion>
            </>
          ) : (
            <>
          <Seccion titulo="§2 · Datos de la Festejada" descripcion="La fecha y la hora se editan en la sección Fecha.">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Campo label="Título / Festejada(s) *" value={formData.titulo} onChange={(v) => set({ titulo: v })} placeholder="Ej. Melissa Cardenas" />
              <Campo
                label="Enlace Personalizado (Slug) *"
                value={formData.slug}
                onChange={(v) => set({ slug: v })}
                placeholder="melissa-cardenas"
                disabled={formData.slug === "demo"}
                ayuda={formData.slug === "demo" ? "El enlace del demo público no se puede cambiar." : "URL: /save-the-date/" + (formData.slug || "…")}
              />
              <Campo label="Subtítulo (ES)" value={formData.subtitulo} onChange={(v) => set({ subtitulo: v })} placeholder="Mis Quince Años" ayuda="Se muestra bajo el nombre (título y pie del hero)." />
              <Campo label="Subtítulo (EN)" value={formData.subtituloEn} onChange={(v) => set({ subtituloEn: v })} placeholder="My Sweet Fifteen" ayuda="Vacío = se usa el subtítulo en español." />
              <Campo
                label="Texto Visible de Fecha (ES)"
                value={formData.fechaTextoPersonalizada}
                onChange={(v) => set({ fechaTextoPersonalizada: v })}
                placeholder="Ej. Viernes 18 de Septiembre, 2026"
                ayuda="Si tiene valor, se muestra bajo el título del calendario. Vacío = el calendario sigue igual que hoy."
              />
              <Campo
                label="Texto Visible de Fecha (EN)"
                value={formData.fechaTextoPersonalizadaEn}
                onChange={(v) => set({ fechaTextoPersonalizadaEn: v })}
                placeholder="Friday, September 18, 2026"
                ayuda="Lo mismo que el anterior, en inglés."
              />
              <Campo label="Ciudad / Ubicación" value={formData.ciudad} onChange={(v) => set({ ciudad: v })} placeholder="Ej. Los Angeles, California" />
            </div>
          </Seccion>

          <Seccion titulo="§3 · Fecha del Evento">
            <Campo
              label="Fecha y Hora del Evento *"
              type="datetime-local"
              value={formData.fechaEvento}
              onChange={(v) => set({ fechaEvento: v })}
              ayuda="La fecha mueve el calendario y el contador de la vista previa."
            />
          </Seccion>

          <Seccion titulo="§4 · Música" descripcion="Audio que suena al abrir la invitación.">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Campo
                label="Título de la Canción"
                value={formData.musicaTitulo}
                onChange={(v) => set({ musicaTitulo: v })}
                placeholder="Ej. A Thousand Years (Instrumental)"
                ayuda="Si tiene valor, se muestra bajo el reproductor. Vacío = nada cambia."
              />
              <Campo label="URL del Audio (MP3)" value={formData.musicaUrl} onChange={(v) => set({ musicaUrl: v })} placeholder="https://…" />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <label className="flex items-center gap-2 px-4 py-2.5 bg-[#7A002A] text-white rounded-xl cursor-pointer text-xs font-bold hover:bg-[#5C001F] transition-colors">
                <Upload size={14} />
                {subiendoArchivo === "musicaUrl" ? "Subiendo..." : "Subir MP3"}
                <input type="file" accept="audio/*" className="hidden" onChange={(e) => handleSubirArchivo(e, "musicaUrl", true)} />
              </label>
              {formData.musicaUrl && (
                <button
                  onClick={() => toggleProbarAudio(formData.musicaUrl)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-white border border-stone-300 rounded-xl text-xs font-bold text-stone-700 hover:bg-stone-50"
                >
                  {reproduciendoAudio ? <Square size={14} /> : <Play size={14} />}
                  {reproduciendoAudio ? "Detener prueba" : "Probar Audio"}
                </button>
              )}
            </div>
          </Seccion>

          <Seccion titulo="§5 · Fotos" descripcion="Portada del sobre, foto al abrirlo y galería (se ve en la vista previa). Clic en una foto para verla grande." abiertoPorDefecto={false}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Foto de Portada (Sobre, 9:16)
                </label>
                {formData.fotoPortadaUrl ? (
                  <div
                    className="relative w-28 rounded-xl overflow-hidden border border-stone-200 cursor-pointer"
                    onClick={() => setFotoAmpliada(formData.fotoPortadaUrl)}
                    title="Clic para ver grande"
                  >
                    <img src={formData.fotoPortadaUrl} alt="Portada" className="w-full aspect-[9/16] object-cover" />
                    <button
                      onClick={(e) => { e.stopPropagation(); set({ fotoPortadaUrl: "" }); }}
                      className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full hover:bg-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-stone-300 rounded-xl cursor-pointer hover:border-[#7A002A] hover:bg-stone-50">
                    <ImageIcon size={24} className="text-stone-400" />
                    <span className="text-[11px] text-stone-500 mt-1">Subir foto (9:16)</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSubirArchivo(e, "fotoPortadaUrl")} />
                  </label>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Foto al Abrir el Sobre
                </label>
                {formData.fotoSobreAbiertoUrl ? (
                  <div
                    className="relative w-28 rounded-xl overflow-hidden border border-stone-200 cursor-pointer"
                    onClick={() => setFotoAmpliada(formData.fotoSobreAbiertoUrl)}
                    title="Clic para ver grande"
                  >
                    <img src={formData.fotoSobreAbiertoUrl} alt="Al abrir" className="w-full aspect-[9/16] object-cover" />
                    <button
                      onClick={(e) => { e.stopPropagation(); set({ fotoSobreAbiertoUrl: "" }); }}
                      className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full hover:bg-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-stone-300 rounded-xl cursor-pointer hover:border-[#7A002A] hover:bg-stone-50">
                    <ImageIcon size={24} className="text-stone-400" />
                    <span className="text-[11px] text-stone-500 mt-1">Subir foto del sobre abierto</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSubirArchivo(e, "fotoSobreAbiertoUrl")} />
                  </label>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                Galería de Fotos ({formData.galeriaFotosUrls.length})
              </label>
              <div className="flex flex-wrap gap-2.5">
                {formData.galeriaFotosUrls.map((url, idx) => (
                  <div key={idx} className="relative w-28 h-28 shrink-0">
                    <img src={url} alt={`Galería ${idx + 1}`} className="w-full h-full object-cover rounded-xl border border-stone-200" />
                    <div className="absolute bottom-1 right-1 flex gap-1">
                      <button
                        onClick={() => {
                          setFormData((prev) => {
                            const nuevas = [...prev.galeriaFotosUrls];
                            nuevas.splice(idx, 1);
                            return { ...prev, galeriaFotosUrls: nuevas };
                          });
                          setCambiosSinGuardar(true);
                        }}
                        className="bg-black/60 text-white p-1 rounded-full hover:bg-red-600"
                      >
                        <Trash2 size={13} />
                      </button>
                      <label className="bg-black/60 text-white p-1 rounded-full hover:bg-[#7A002A] cursor-pointer">
                        <RefreshCw size={13} />
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSubirArchivo(e, `galeria-${idx}`)} />
                      </label>
                    </div>
                  </div>
                ))}
                <label className="w-28 h-28 flex flex-col items-center justify-center border-2 border-dashed border-stone-300 rounded-xl cursor-pointer hover:border-[#7A002A] hover:bg-stone-50 text-stone-500">
                  <Plus size={20} />
                  <span className="text-[11px] font-bold mt-1">Agregar foto</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleSubirArchivo(e, `galeria-${formData.galeriaFotosUrls.length}`)}
                  />
                </label>
              </div>
              <p className="text-[11px] text-stone-500 mt-2">
                Si una foto no tiene URL, se guarda como espacio vacío y no aparece. Edítala con el ícono de actualizar.
              </p>
            </div>
          </Seccion>

          <Seccion titulo="§6 · RSVP" descripcion="El STD ya no tiene formulario propio: muestra el mismo RSVP de la invitación principal, con su lista de invitados. El teléfono también se toma de la invitación.">
            {eventoVinculado?.telefonoWhatsappRsvp ? (
              <div>
                <label className="text-[11px] font-bold text-stone-700">Teléfono / WhatsApp para confirmar por teléfono</label>
                <input
                  type="text"
                  value={eventoVinculado.telefonoWhatsappRsvp}
                  disabled
                  className="mt-2 w-full px-3 py-1.5 rounded-lg border border-stone-200 bg-stone-50 text-xs text-stone-500"
                />
                <p className="text-[11px] text-stone-500">Número de la invitación vinculada. Para cambiarlo, edítalo en la invitación.</p>
              </div>
            ) : (
              <Campo
                label="Teléfono / WhatsApp para confirmar por teléfono"
                value={formData.telefonoWhatsapp}
                onChange={(v) => set({ telefonoWhatsapp: v })}
                placeholder="1818..."
                ayuda="Sin invitación vinculada (o sin número en ella): este número se muestra en el formulario RSVP para confirmar por teléfono (ej. 18185551234)."
              />
            )}
          </Seccion>

          <Seccion titulo="§7 · Títulos Bilingües" descripcion="Los títulos editables. Vacío = se oculta ese título." tono="rosa">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-white p-3 rounded-xl border border-stone-200">
                <label className="text-[11px] font-bold text-stone-700">📅 Título del Calendario <span className="font-medium text-stone-400 normal-case">(vacío lo oculta)</span></label>
                <input type="text" value={formData.tituloCalendarioEs} onChange={(e) => set({ tituloCalendarioEs: e.target.value })} placeholder="RESERVA LA FECHA" className="mt-2 w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs" />
                <input type="text" value={formData.tituloCalendarioEn} onChange={(e) => set({ tituloCalendarioEn: e.target.value })} placeholder="SAVE THE DATE" className="mt-1.5 w-full px-3 py-1.5 rounded-lg border border-amber-200 text-xs font-medium text-amber-900" />
              </div>
              <div className="bg-white p-3 rounded-xl border border-stone-200">
                <label className="text-[11px] font-bold text-stone-700">⏰ Título del Contador <span className="font-medium text-stone-400 normal-case">(vacío lo oculta)</span></label>
                <input type="text" value={formData.tituloContadorEs} onChange={(e) => set({ tituloContadorEs: e.target.value })} placeholder="Solo Faltan..." className="mt-2 w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs" />
                <input type="text" value={formData.tituloContadorEn} onChange={(e) => set({ tituloContadorEn: e.target.value })} placeholder="Countdown..." className="mt-1.5 w-full px-3 py-1.5 rounded-lg border border-amber-200 text-xs font-medium text-amber-900" />
              </div>
            </div>
          </Seccion>

          <Seccion titulo="§8 · Textos de la Invitación (ES / EN)" descripcion="Todo lo que antes estaba fijo en el código. Vacío en un título = no aparece; vacío en una etiqueta o botón = vuelve el texto de hoy. Los campos de Coquette solo se ven en esa plantilla." tono="rosa" abiertoPorDefecto={false}>
            <h3 className="text-xs font-bold text-stone-800 flex items-center gap-1.5"><Sparkles size={13} /> Sobre y hero</h3>
            {TEXTOS_SOBRE_HERO.map((t) => (
              <ParBilingue key={t.es} label={t.label} esKey={t.es} enKey={t.en} formData={formData} set={set} titulo={t.titulo} />
            ))}
            <GrupoPlegable titulo="Textos automáticos (música, contador, galería) — casi nunca se tocan">
              <h3 className="text-xs font-bold text-stone-800 flex items-center gap-1.5"><Music size={13} /> Música y contador</h3>
              {TEXTOS_MUSICA_CONTADOR.map((t) => (
                <ParBilingue key={t.es} label={t.label} esKey={t.es} enKey={t.en} formData={formData} set={set} titulo={t.titulo} />
              ))}
              <h3 className="text-xs font-bold text-stone-800 pt-2">Galería (solo Coquette)</h3>
              {TEXTOS_GALERIA_DESPEDIDA.filter((t) => t.es !== "despedidaEs").map((t) => (
                <ParBilingue key={t.es} label={t.label} esKey={t.es} enKey={t.en} formData={formData} set={set} titulo={t.titulo} />
              ))}
            </GrupoPlegable>
            <h3 className="text-xs font-bold text-stone-800 pt-2">Despedida (solo Coquette)</h3>
            {TEXTOS_GALERIA_DESPEDIDA.filter((t) => t.es === "despedidaEs").map((t) => (
              <ParBilingue key={t.es} label={t.label} esKey={t.es} enKey={t.en} formData={formData} set={set} titulo={t.titulo} />
            ))}
            <div className="bg-white p-3 rounded-xl border border-stone-200 space-y-2">
              <label className="text-[11px] font-bold text-stone-700 block">
                Divisor de la galería (solo Coquette) <span className="font-medium text-stone-400 normal-case">(vacío lo oculta — igual en los dos idiomas)</span>
              </label>
              <input
                type="text"
                value={formData.divisorGaleria}
                onChange={(e) => set({ divisorGaleria: e.target.value })}
                placeholder="SAVE THE DATE"
                className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
              />
            </div>
            <h3 className="text-xs font-bold text-stone-800 pt-2">Calendario (descripción)</h3>
            <ParBilingue
              label="Descripción del evento de calendario"
              esKey="descripcionCalendarioEs"
              enKey="descripcionCalendarioEn"
              formData={formData}
              set={set}
              ayuda="Es la descripción que se guarda en Google/Apple Calendar. Usa {nombre} para el nombre de la festejada."
            />
            <h3 className="text-xs font-bold text-stone-800 pt-2">Textos adicionales (Save Our Date)</h3>
            <ParBilingue label="Subtítulo del sobre" esKey="subtituloSobreEs" enKey="subtituloSobreEn" formData={formData} set={set} titulo />
            <ParBilingue label="Texto para abrir el sobre" esKey="abrirInvitacionEs" enKey="abrirInvitacionEn" formData={formData} set={set} />
            <ParBilingue label="Invitación formal (sobre countdown)" esKey="invitacionFormalEs" enKey="invitacionFormalEn" formData={formData} set={set} />
            <ParBilingue label="Botón compartir dirección" esKey="compartirDireccionEs" enKey="compartirDireccionEn" formData={formData} set={set} />
            <ParBilingue label="Etiqueta superior de despedida" esKey="despedidaLabelEs" enKey="despedidaLabelEn" formData={formData} set={set} titulo />
            <ParBilingue label="Botón volver arriba" esKey="volverArribaEs" enKey="volverArribaEn" formData={formData} set={set} />
          </Seccion>

          <Seccion titulo="§9 · Colores">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Campo label="Color del Sobre" type="color" value={formData.colorSobre} onChange={(v) => set({ colorSobre: v })} ayuda="Color de fondo del sobre de portada." />
              <Campo label="Color del Sello" type="color" value={formData.colorSello} onChange={(v) => set({ colorSello: v })} ayuda="Color del sello de la invitación." />
            </div>
          </Seccion>

          <Seccion titulo="§10 · Módulos" descripcion="Apaga o prende cada sección del Save the Date.">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {([
                ["mostrarSobre", "Mostrar Sobre"],
                ["mostrarGaleria", "Mostrar Galería de Fotos"],
                ["mostrarContador", "Mostrar Cuenta Regresiva"],
                ["mostrarCalendario", "Mostrar Calendario"],
              ] as const).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2.5 bg-white px-3 py-2.5 rounded-xl border border-stone-200 cursor-pointer hover:border-[#7A002A]/40">
                  <input
                    type="checkbox"
                    checked={formData[key]}
                    onChange={(e) => set({ [key]: e.target.checked } as Partial<StdFormData>)}
                    className="w-4 h-4 rounded accent-[#7A002A]"
                  />
                  <span className="text-xs font-bold text-stone-800">{label}</span>
                </label>
              ))}
              {([
                ["mostrarHero", "Mostrar Sección 1 (Principal / Hero)"],
                ["mostrarDespedida", "Mostrar Sección 7 (Despedida)"],
              ] as const).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2.5 bg-white px-3 py-2.5 rounded-xl border border-stone-200 cursor-pointer hover:border-[#7A002A]/40">
                  <input
                    type="checkbox"
                    checked={formData[key] !== "false"}
                    onChange={(e) => set({ [key]: e.target.checked ? "true" : "false" } as Partial<StdFormData>)}
                    className="w-4 h-4 rounded accent-[#7A002A]"
                  />
                  <span className="text-xs font-bold text-stone-800">{label}</span>
                </label>
              ))}
            </div>
          </Seccion>

          <Seccion titulo="§11 · Arreglo" descripcion="Foto divisora entre Reserva tu fecha y la Cuenta regresiva. Solo la imagen, sin título. Clic en la foto para verla grande." abiertoPorDefecto={false}>
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                Foto del Arreglo
              </label>
              {formData.arregloFotoUrl ? (
                <div
                  className="relative w-28 rounded-xl overflow-hidden border border-stone-200 cursor-pointer"
                  onClick={() => setFotoAmpliada(formData.arregloFotoUrl)}
                  title="Clic para ver grande"
                >
                  <img src={formData.arregloFotoUrl} alt="Arreglo" className="w-full aspect-[4/5] object-cover" />
                  <button
                    onClick={(e) => { e.stopPropagation(); set({ arregloFotoUrl: "" }); }}
                    className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full hover:bg-red-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-stone-300 rounded-xl cursor-pointer hover:border-[#7A002A] hover:bg-stone-50">
                  <ImageIcon size={24} className="text-stone-400" />
                  <span className="text-[11px] text-stone-500 mt-1">Subir foto del arreglo</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSubirArchivo(e, "arregloFotoUrl")} />
                </label>
              )}
              <p className="text-[11px] text-stone-500 mt-2">
                Por defecto sale la foto de flores. Si la quitas, la sección no se muestra hasta que subas otra.
              </p>
            </div>
            <label className="flex items-center gap-2.5 bg-white px-3 py-2.5 rounded-xl border border-stone-200 cursor-pointer hover:border-[#7A002A]/40 mt-3">
              <input
                type="checkbox"
                checked={formData.mostrarArreglo}
                onChange={(e) => set({ mostrarArreglo: e.target.checked })}
                className="w-4 h-4 rounded accent-[#7A002A]"
              />
              <span className="text-xs font-bold text-stone-800">Mostrar Arreglo</span>
            </label>
          </Seccion>
            </>
          )}

          <button
            onClick={handleGuardar}
            disabled={guardando}
            className="w-full flex items-center justify-center gap-2 bg-[#7A002A] text-white font-bold py-3.5 rounded-xl text-sm hover:bg-[#5C001F] transition-colors disabled:opacity-50 shadow-lg"
          >
            {guardando ? <RefreshCw size={16} className="animate-spin" /> : <Check size={16} />}
            {guardando ? "Guardando..." : "Guardar Cambios"}
          </button>
        </div>

        {/* ── Vista previa en vivo (derecha) ── */}
        <div className="lg:sticky lg:top-[76px]">
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-sm font-bold text-stone-800 flex items-center gap-2">
              <Eye size={16} /> Vista previa en vivo
            </h2>
            <span className="text-[11px] text-stone-500">
              {nombrePlantillaLabel} · se actualiza al escribir
            </span>
          </div>
          <div className="flex flex-col items-center">
            <div className="relative w-full max-w-[400px] h-[780px] bg-stone-900 rounded-[48px] p-3.5 shadow-2xl border-4 border-stone-800">
              <div className="absolute top-[10px] left-1/2 -translate-x-1/2 w-[100px] h-[24px] bg-stone-900 rounded-full z-10" />
              <div className="w-full h-full bg-white rounded-[38px] overflow-y-auto overflow-x-hidden relative [transform:translateZ(0)]">
                {esSaveOurDate ? (
                  <SaveOurDateSaveTheDate data={previewData as any} preview />
                ) : esCoquette ? (
                  <CoquettePinkSaveTheDate data={previewData as any} preview />
                ) : (
                  <QuinceRosadoSaveTheDate data={previewData as any} preview />
                )}
              </div>
              <div className="absolute bottom-[6px] left-1/2 -translate-x-1/2 w-[120px] h-[4px] bg-white/30 rounded-full" />
            </div>
            <p className="text-[11px] text-stone-500 mt-3 text-center max-w-[400px]">
              Toca el sobre para abrirlo como lo haría el invitado. El formulario RSVP no
              envía nada en la vista previa.
            </p>
          </div>
        </div>
      </div>
      {fotoAmpliada && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4" onClick={() => setFotoAmpliada(null)}>
          <button type="button" onClick={() => setFotoAmpliada(null)} className="absolute top-4 right-4 bg-white/10 text-white p-2 rounded-full hover:bg-white/20" aria-label="Cerrar">
            <X size={20} />
          </button>
          <img src={fotoAmpliada} alt="Foto ampliada" className="max-h-[90vh] max-w-full object-contain rounded-xl" />
        </div>
      )}
    </div>
  );
}
