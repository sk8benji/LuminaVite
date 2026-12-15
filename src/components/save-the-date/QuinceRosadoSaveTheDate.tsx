"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Calendar,
  Clock,
  Heart,
  Sparkles,
  MapPin,
  CalendarPlus,
  Volume2,
  VolumeX,
  Share2,
  ChevronDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
} from "lucide-react";
import confetti from "canvas-confetti";
import { generateGoogleCalendarUrl, downloadIcsFile } from "@/lib/calendar-generator";
import DynamicRsvpForm from "@/components/invitation/DynamicRsvpForm";
import { fraseFechaLimiteRsvp } from "@/lib/fecha-limite";
import { TEXTOS_STD_DEFAULTS, conNombre, type TextoStdKey, type TextosStdData } from "@/lib/save-the-date-textos";
import {
  getSectionBgStyle,
  getTypographyVars,
  getColorCss,
  hasCustomBg,
  resolveDespedidaBg,
} from "@/lib/save-the-date-bg";
import { rsvpPropsDesdeStd } from "@/lib/rsvp-textos";
import { getFontCss, getFontVars } from "@/lib/std-fonts";

export interface SaveTheDateProps {
  data: {
    slug: string;
    titulo: string;
    subtitulo?: string | null;
    subtituloEn?: string | null;
    mensaje?: string | null;
    fechaEvento: string | Date;
    fechaTextoPersonalizada?: string | null;
    ciudad?: string | null;
    colorSobre?: string | null;
    colorSello?: string | null;
    fotoPortadaUrl: string;
    fotoSobreAbiertoUrl?: string | null; // 2ª foto del hero, se ve al abrir el sobre
    galeriaFotosUrls: string[];
    musicaUrl?: string | null;
    musicaTitulo?: string | null;
    mostrarSobre: boolean;
    mostrarGaleria: boolean;
    mostrarContador: boolean;
    mostrarCalendario: boolean;
    telefonoWhatsapp?: string | null;
    // Slug del evento vinculado: el RSVP es el mismo formulario de la
    // invitación principal (DynamicRsvpForm). Sin evento no hay lista de
    // invitados y no se muestra el formulario (demos).
    eventoSlug?: string | null;
    // Ajustes RSVP del evento vinculado: el STD toma lo que está en la
    // invitación principal (modalidad, títulos, fecha límite, pases...).
    eventoModalidadRsvp?: string | null;
    eventoMaxPases?: number | null;
    eventoPermitirTelefono?: boolean | null;
    eventoFechaLimiteRsvp?: string | Date | null;
    eventoRsvpFechaLimite?: string | null;
    eventoRsvpFechaLimiteEn?: string | null;
    rsvpTextosJson?: string | null;
    eventoRsvpTitulo?: string | null;
    eventoRsvpTituloEn?: string | null;
    eventoRsvpSubtitulo?: string | null;
    eventoRsvpSubtituloEn?: string | null;
    eventoRsvpTelefonoTitulo?: string | null;
    eventoRsvpTelefonoTituloEn?: string | null;
    eventoCeremoniaMapUrl?: string | null;
    eventoRecepcionMapUrl?: string | null;
    // Títulos bilingües configurables desde el admin
    tituloCalendarioEs?: string | null;
    tituloCalendarioEn?: string | null;
    tituloContadorEs?: string | null;
    tituloContadorEn?: string | null;
    // Sección "Arreglo": foto divisora entre calendario y countdown.
    arregloFotoUrl?: string | null;
    mostrarArreglo?: boolean;
  } & TextosStdData;
  skipIntro?: boolean;
  /** Vista previa del editor: la confirmación no se envía a la API. */
  preview?: boolean;
}

export default function QuinceRosadoSaveTheDate({
  data,
  skipIntro = false,
  preview = false,
}: SaveTheDateProps) {
  // Idioma activo (por defecto entra en inglés: 'EN')
  const [idioma, setIdioma] = useState<"EN" | "ES">("EN");
  // Fuentes y colores elegidos en el editor ("" = default del template)
  const tipografiaCss = [getFontCss(data), getColorCss(data)]
    .filter(Boolean)
    .join("\n");

  // Estado del sobre (abierto o cerrado)
  const [sobreAbierto, setSobreAbierto] = useState(
    skipIntro || !data.mostrarSobre
  );
  const [animandoSobre, setAnimandoSobre] = useState(false);

  // Música
  const [reproduciendo, setReproduciendo] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const contenidoRef = useRef<HTMLDivElement | null>(null);

  // Fecha del evento
  const fechaObj = useMemo(() => new Date(data.fechaEvento), [data.fechaEvento]);

  // Cuenta regresiva: Si la fecha objetivo quedó en el pasado (como septiembre 2026 en demo),
  // calculamos hacia una fecha futura (18 de septiembre de 2027) para que el reloj corra en vivo
  const fechaCountdown = useMemo(() => {
    const raw = new Date(data.fechaEvento);
    if (raw.getTime() <= Date.now()) {
      const futura = new Date(raw);
      futura.setFullYear(2027);
      if (futura.getTime() <= Date.now()) {
        futura.setFullYear(new Date().getFullYear() + 1);
      }
      return futura;
    }
    return raw;
  }, [data.fechaEvento]);

  const [tiempo, setTiempo] = useState({
    dias: 0,
    horas: 0,
    minutos: 0,
    segundos: 0,
  });

  // Nombre de la niña (por defecto "Melissa")
  const nombreFestejada = data.titulo || "Melissa";
  const fotoPrincipal =
    data.fotoPortadaUrl || "/assets/save-the-date/principal.jpeg";

  // Actualizar cuenta regresiva en tiempo real
  useEffect(() => {
    const target = fechaCountdown.getTime();
    const calcular = () => {
      const ahora = Date.now();
      const diff = target - ahora;

      if (diff <= 0) {
        setTiempo((prev) => {
          if (prev.dias === 0 && prev.horas === 0 && prev.minutos === 0 && prev.segundos === 0) return prev;
          return { dias: 0, horas: 0, minutos: 0, segundos: 0 };
        });
        return;
      }

      const dias = Math.floor(diff / (1000 * 60 * 60 * 24));
      const horas = Math.floor(
        (diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutos = Math.floor((diff % (1000 * 60)) / (1000 * 60));
      const segundos = Math.floor((diff % (1000 * 60)) / 1000);

      setTiempo({ dias, horas, minutos, segundos });
    };

    calcular();
    const interval = setInterval(calcular, 1000);
    return () => clearInterval(interval);
  }, [fechaCountdown]);

  // Manejar audio
  const toggleMusica = () => {
    if (!audioRef.current) return;
    if (reproduciendo) {
      audioRef.current.pause();
      setReproduciendo(false);
    } else {
      audioRef.current
        .play()
        .then(() => setReproduciendo(true))
        .catch(() => {});
    }
  };

  const abrirSobre = () => {
    if (animandoSobre || sobreAbierto) return;
    setAnimandoSobre(true);

    if (data.musicaUrl && audioRef.current) {
      audioRef.current
        .play()
        .then(() => setReproduciendo(true))
        .catch(() => {});
    }

    // Efecto de apertura con confeti dorado y rosa
    setTimeout(() => {
      setSobreAbierto(true);
      setAnimandoSobre(false);

      try {
        confetti({
          particleCount: 70,
          spread: 75,
          origin: { y: 0.6 },
          colors: ["#D4AF37", "#C5A059", "#F8D7DA", "#FFFFFF", "#7A002A"],
        });
      } catch {}
    }, 400);
  };

  const scrollHaciaDetalles = () => {
    if (contenidoRef.current) {
      contenidoRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Días y nombres del mes para el calendario bilingüe
  const anio = fechaObj.getFullYear();
  const mesIdx = fechaObj.getMonth();
  const diaEvento = fechaObj.getDate();

  const mesesEs = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];
  const mesesEn = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const nombreMes = idioma === "EN" ? (mesesEn[mesIdx] || "September") : (mesesEs[mesIdx] || "Septiembre");

  const diasSemanaHeaders = idioma === "EN"
    ? ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]
    : ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];

  // Títulos bilingües solicitados configurables desde el admin
  const tituloCalendario = idioma === "EN"
    ? (data.tituloCalendarioEn || "SAVE THE DATE")
    : (data.tituloCalendarioEs || "RESERVA LA FECHA");

  const tituloContador = idioma === "EN"
    ? (data.tituloContadorEn || "Countdown...")
    : (data.tituloContadorEs || "Solo Faltan...");

  // Frase de fecha límite del RSVP: la misma que la invitación principal
  // (deriva de la fecha/frase guardada en el evento vinculado).
  const datosFechaLimiteRsvp = {
    rsvpFechaLimite: data.eventoRsvpFechaLimite,
    rsvpFechaLimiteEn: data.eventoRsvpFechaLimiteEn,
    fechaLimiteRsvp: data.eventoFechaLimiteRsvp,
  };
  const rsvpFechaLimiteEs = fraseFechaLimiteRsvp(datosFechaLimiteRsvp, "es");
  const rsvpFechaLimiteEn = fraseFechaLimiteRsvp(datosFechaLimiteRsvp, "en");
  // Textos RSVP editables del STD (datos intactos, solo textos).
  const rsvpProps = rsvpPropsDesdeStd(data, rsvpFechaLimiteEs, rsvpFechaLimiteEn);

  const subtituloTarjeta = idioma === "EN"
    ? (data.subtituloEn || "MY SWEET FIFTEEN")
    : (data.subtitulo || "MIS XV AÑOS");

  // Textos configurables ES/EN (ver save-the-date-textos.ts).
  // textoTitulo: "" = esa línea no aparece (se resuelve con ??).
  // textoUi: "" = vuelve al texto de hoy (se resuelve con ||).
  const textoTitulo = (keyEs: TextoStdKey, keyEn: TextoStdKey): string =>
    idioma === "EN"
      ? (data[keyEn] ?? TEXTOS_STD_DEFAULTS[keyEn])
      : (data[keyEs] ?? TEXTOS_STD_DEFAULTS[keyEs]);
  const textoUi = (keyEs: TextoStdKey, keyEn: TextoStdKey): string =>
    idioma === "EN"
      ? (data[keyEn] || TEXTOS_STD_DEFAULTS[keyEn])
      : (data[keyEs] || TEXTOS_STD_DEFAULTS[keyEs]);

  const tituloSobre = textoTitulo("tituloSobreEs", "tituloSobreEn");
  const verDetalles = textoUi("verDetallesEs", "verDetallesEn");
  const despedida = textoTitulo("despedidaEs", "despedidaEn");
  const despedidaLabel = textoTitulo("despedidaLabelEs", "despedidaLabelEn");
  const volverArribaTxt = textoUi("volverArribaEs", "volverArribaEn");
  const mostrarHero = data.mostrarHero !== "false";
  const mostrarRsvp = data.mostrarRsvp !== "false";
  const mostrarDespedida = data.mostrarDespedida !== "false";
  const {
    fotoUrl: despedidaFoto,
    overlayColor: despedidaOverlayColor,
    overlayOpacity: despedidaOpacity,
    isGrayscale: despedidaBn,
  } = resolveDespedidaBg(data, "#3E2723");
  const musicaPresiona = textoUi("musicaPresionaEs", "musicaPresionaEn");
  const musicaSonando = textoUi("musicaSonandoEs", "musicaSonandoEn");
  const labelDias = textoUi("etiquetaDiasEs", "etiquetaDiasEn");
  const labelHoras = textoUi("etiquetaHorasEs", "etiquetaHorasEn");
  const labelMin = textoUi("etiquetaMinEs", "etiquetaMinEn");
  const labelSeg = textoUi("etiquetaSegEs", "etiquetaSegEn");
  const descripcionCalendario = conNombre(textoUi("descripcionCalendarioEs", "descripcionCalendarioEn"), nombreFestejada);
  // Texto visible de fecha (campo `fechaTextoPersonalizada` + su variante
  // EN): si tiene valor se muestra bajo el título del calendario; si está
  // vacío, el calendario sigue igual que hoy.
  const fechaTextoVisible = idioma === "EN"
    ? (data.fechaTextoPersonalizadaEn || "")
    : (data.fechaTextoPersonalizada || "");

  // Generar cuadrícula del calendario iniciando en Domingo (DOM a SÁB)
  const primerDiaSemana = new Date(anio, mesIdx, 1).getDay(); // 0 = Domingo
  const diasEnMes = new Date(anio, mesIdx + 1, 0).getDate();
  const offsetDias = primerDiaSemana; // 0 = Domingo

  const matrizDias: (number | null)[] = [];
  for (let i = 0; i < offsetDias; i++) matrizDias.push(null);
  for (let d = 1; d <= diasEnMes; d++) matrizDias.push(d);

  return (
    <div
      className="min-h-screen text-[#2C1F1B] font-sans antialiased relative overflow-x-clip overflow-y-visible selection:bg-[#7A002A] selection:text-white pb-20"
      style={{
        ...getTypographyVars(data),
        ...getFontVars(data),
        fontFamily: "var(--std-font-body, ui-sans-serif, system-ui, sans-serif)",
        backgroundImage: "url('/assets/save-the-date/background.webp')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
        overflowX: "clip",
      }}
    >
      {/* Fuentes y colores elegidos; vacío = default del template */}
      {tipografiaCss ? (
        <style dangerouslySetInnerHTML={{ __html: tipografiaCss }} />
      ) : null}
      <style jsx>{`
        h1:not(.std-cat-subtitulo) { font-size: calc(clamp(2.2rem, 6vw, 3.5rem) * var(--std-scale-title, 1)); }
        h2:not(.std-cat-subtitulo) { font-size: calc(clamp(1.3rem, 4vw, 2.2rem) * var(--std-scale-title, 1)); }
        h3:not(.std-cat-subtitulo) { font-size: calc(clamp(1.8rem, 4.5vw, 2.75rem) * var(--std-scale-title, 1)); }
        .std-cat-subtitulo { zoom: var(--std-scale-sub, 1); }
        .std-cat-texto { zoom: var(--std-scale-body, 1); }
        /* El formulario RSVP sigue la escala de Textos/Botones; el ancho se
           compensa para que la tarjeta no se salga en el teléfono. */
        :global(.rsvp-form-card) { zoom: var(--std-scale-body, 1); max-width: calc(340px / var(--std-scale-body, 1)); }
      `}</style>
      {/* Selector Flotante de Idioma Superior Derecho (EN | ES, por defecto EN) */}
      <aside
        aria-label="Selector de idioma"
        className="fixed top-3.5 right-3.5 sm:top-5 sm:right-5 z-50 flex items-center bg-white/90 backdrop-blur-md border border-[#C5A059]/45 rounded-full p-0.5 shadow-[0_4px_16px_rgba(90,60,45,0.18)] transition hover:shadow-lg"
      >
        <button
          type="button"
          onClick={() => setIdioma("EN")}
          className={`px-3 py-1 rounded-full text-[11px] font-bold tracking-wider transition-all cursor-pointer ${
            idioma === "EN"
              ? "bg-[#C5A059] text-white shadow-xs"
              : "text-[#7A5C32] hover:text-[#5C4538]"
          }`}
          title="Switch to English"
        >
          EN
        </button>
        <button
          type="button"
          onClick={() => setIdioma("ES")}
          className={`px-3 py-1 rounded-full text-[11px] font-bold tracking-wider transition-all cursor-pointer ${
            idioma === "ES"
              ? "bg-[#C5A059] text-white shadow-xs"
              : "text-[#7A5C32] hover:text-[#5C4538]"
          }`}
          title="Cambiar a Español"
        >
          ES
        </button>
      </aside>
      {/* Capa de velo suave para unificar el fondo satinado */}
      <div className="fixed inset-0 bg-white/35 pointer-events-none backdrop-blur-[1px]" />

      {/* Audio Element Oculto */}
      {data.musicaUrl && (
        <audio ref={audioRef} src={data.musicaUrl} preload="auto" loop />
      )}


      {/* ============================================================== */}
      {/* 1. PRIMERA SECCIÓN: FOTO DE LA QUINCEAÑERA (60svh) + SOBRE COMPACTO (78%) */}
      {/* ============================================================== */}
      {(mostrarHero || !sobreAbierto) && (
      <section
        className="relative h-[100dvh] max-h-[100dvh] flex flex-col justify-between items-center px-0 pt-0 pb-4 overflow-hidden"
        style={
          !sobreAbierto && hasCustomBg(data.bgSobre, ["#4A1420"])
            ? getSectionBgStyle(data.bgSobre, "#F9EEF0")
            : sobreAbierto && hasCustomBg(data.bgHero, ["#43131E"])
              ? getSectionBgStyle(data.bgHero, "#2C1F1B")
              : undefined
        }
      >
        {/* PARTE SUPERIOR: FOTO CON MÁS ALTURA (60svh) Y MÁSCARA AL 68% */}
        <div className="w-full max-w-md flex flex-col items-center relative pt-0">
          <div
            className="relative w-full h-[58svh] sm:h-[60svh] overflow-hidden"
            style={{
              WebkitMaskImage:
                "linear-gradient(to bottom, black 68%, transparent 100%)",
              maskImage:
                "linear-gradient(to bottom, black 68%, transparent 100%)",
            }}
          >
            {/* Foto 1: Estado Sobre Cerrado (principal.jpeg) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={fotoPrincipal}
              alt={nombreFestejada}
              className={`w-full h-full object-cover object-[center_20%] absolute inset-0 transition-opacity duration-1000 ${
                sobreAbierto ? "opacity-0 pointer-events-none" : "opacity-100"
              }`}
              style={{
                filter: "contrast(1.06) saturate(1.08)",
              }}
            />

            {/* Foto 2: Estado Sobre Abierto (personalizada o la del demo) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.fotoSobreAbiertoUrl || "/assets/save-the-date/f291897753a9fc56f20003d177749b21.webp"}
              alt={nombreFestejada}
              className={`w-full h-full object-cover object-[center_15%] absolute inset-0 transition-opacity duration-1000 ${
                sobreAbierto ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
              style={{
                filter: "contrast(1.06) saturate(1.08)",
              }}
            />
          </div>
        </div>

        {/* PARTE INFERIOR: TÍTULO Y SOBRE AGRUPADOS CON 10px DE AIRE EXACTO */}
        <div
          className="w-full flex flex-col items-center justify-end relative px-4 z-10 pb-4 sm:pb-6"
          style={{
            maxWidth: "78%",
            marginTop: "-18px",
          }}
        >
          {/* Caligrafía "Save the Date" SOLO EN SOBRE CERRADO CON 10px HACIA EL SOBRE */}
          {!sobreAbierto && (
            <div
              className="text-center relative px-4 animate-in fade-in duration-500"
              style={{
                marginBottom: "10px",
                zIndex: 12,
                textShadow: "0px 2px 10px rgba(255, 248, 240, 0.9)",
              }}
            >
              {tituloSobre !== "" && (
                <h2
                  className="std-cat-titulo text-[2.4rem] sm:text-[2.7rem] leading-none font-normal tracking-wide"
                  style={{
                    fontFamily: "var(--std-font-title, 'Great Vibes', cursive)",
                    color: "#4a3b32",
                  }}
                >
                  {tituloSobre}
                </h2>
              )}
            </div>
          )}

          <div
            onClick={!sobreAbierto ? abrirSobre : undefined}
            className={`w-full relative transition-all duration-700 transform flex flex-col items-center ${
              !sobreAbierto ? "cursor-pointer hover:scale-102 active:scale-98" : ""
            } ${animandoSobre ? "scale-105 -translate-y-2" : ""}`}
          >
            {/* SOBRE CERRADO (COMPACTO) */}
            {!sobreAbierto ? (
              <div className="w-full relative flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Pulso brillante sobre el sello dorado */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
                  style={{ top: "50%" }}
                >
                  <span className="relative flex h-8 w-8 items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-60"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-300/80 shadow-md"></span>
                  </span>
                </div>

                {/* Sobre cerrado compacto */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/save-the-date/sobre-cerrado-plain.webp"
                  alt="Sobre cerrado"
                  className="w-full max-w-[260px] sm:max-w-[280px] max-h-[32svh] object-contain transition-all duration-500"
                  style={{
                    filter:
                      "contrast(1.06) drop-shadow(0 12px 20px rgba(90, 60, 45, 0.22))",
                  }}
                />
              </div>
            ) : (
              /* SOBRE ABIERTO CON LA TARJETA QUE DICE "MIS XV AÑOS - MELISSA" */
              <div className="w-full relative animate-in zoom-in-95 duration-500 flex flex-col items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/save-the-date/sobre-abierto.webp"
                  alt="Sobre abierto"
                  className="w-full max-w-[265px] sm:max-w-[285px] max-h-[35svh] object-contain"
                  style={{
                    filter:
                      "contrast(1.06) drop-shadow(0 12px 20px rgba(90, 60, 45, 0.22))",
                  }}
                />

                {/* TEXTO EXACTO DENTRO DE LA TARJETA */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 w-[62%] text-center pointer-events-none flex flex-col items-center justify-center"
                  style={{ top: "35%" }}
                >
                  <span className="std-cat-subtitulo font-serif text-[11px] sm:text-[13px] uppercase tracking-[0.24em] text-[#2A1B16] font-semibold block leading-tight">
                    {subtituloTarjeta}
                  </span>
                  <span
                    className="std-cat-titulo text-2xl sm:text-3xl text-[#3E2723] font-normal leading-tight mt-1"
                    style={{ fontFamily: "var(--std-font-title, 'Great Vibes', cursive)" }}
                  >
                    {nombreFestejada}
                  </span>
                </div>

                {/* Indicador discreto para deslizar hacia abajo una vez abierto */}
                <div className="mt-1 text-center animate-bounce">
                  <button
                    type="button"
                    onClick={scrollHaciaDetalles}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[11px] font-semibold text-[#7A002A] shadow-md border border-white/70 hover:bg-white cursor-pointer transition active:scale-95"
                  >
                    <span>{verDetalles}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#C5A059]" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      )}

      {/* ============================================================== */}
      {/* 2. CONTENIDO COMPLETO REVELADO AL ABRIR EL SOBRE */}
      {/* ============================================================== */}
      {sobreAbierto && (
        <div
          ref={contenidoRef}
          className="w-full relative z-10 animate-in fade-in duration-700"
        >
          {/* ============================================================ */}
          {/* SECCIÓN 2: GALERÍA DE FOTOS + REPRODUCTOR + CORONA + FLORES */}
          {/* ============================================================ */}
          <section
            className="galeria-section relative w-full flex flex-col items-center overflow-visible"
            style={
              hasCustomBg(data.bgGaleria, ["#43131E"])
                ? {
                    ...getSectionBgStyle(data.bgGaleria, "#2C1F1B"),
                    paddingTop: "32px",
                    paddingBottom: "16px",
                    borderTop: "1px solid rgba(197, 160, 89, 0.4)",
                  }
                : {
                    paddingTop: "32px",
                    paddingBottom: "16px",
                    background:
                      "linear-gradient(180deg, rgba(235, 206, 209, 0.45) 0%, rgba(232, 198, 202, 0.75) 45%, rgba(235, 206, 209, 0.4) 85%, transparent 100%)",
                    borderTop: "1px solid rgba(197, 160, 89, 0.4)",
                  }
            }
          >
            {/* 1. REPRODUCTOR DE MÚSICA SUPERIOR (JUSTO ENCIMA DE LA CORONA) */}
            {/* Sin musicaUrl no se muestra: antes el reproductor salía siempre aunque no hubiera audio. */}
            {data.musicaUrl && (
            <div className="w-full max-w-md mx-auto px-4 pb-4 flex flex-col items-center">
              {/* Controles de música con filigranas doradas */}
              <div className="flex items-center justify-center gap-3 sm:gap-4 w-full">
                {/* Filigrana izquierda */}
                <div className="flex items-center flex-1 justify-end">
                  <svg
                    className="w-16 sm:w-24 h-5 text-[#C5A059]"
                    viewBox="0 0 100 20"
                    fill="none"
                    stroke="currentColor"
                  >
                    <path
                      d="M10 10h60M70 10c4 0 7-3 9-5s4-3 6-3 4 2 4 4-2 5-5 5c-3 0-5-2-6-4M70 10c4 0 7 3 9 5s4 3 6 3 4-2 4-4-2-5-5-5c-3 0-5 2-6 4"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                    <circle cx="95" cy="10" r="2" fill="#C5A059" />
                    <circle cx="5" cy="10" r="1.5" fill="#C5A059" />
                  </svg>
                </div>

                {/* Botón Anterior */}
                <button
                  type="button"
                  onClick={() => {
                    if (audioRef.current) {
                      audioRef.current.currentTime = 0;
                      if (!reproduciendo) {
                        audioRef.current.play().then(() => setReproduciendo(true)).catch(() => {});
                      }
                    }
                  }}
                  className="p-1.5 text-[#B89356] hover:text-[#9A7432] active:scale-90 transition cursor-pointer"
                  title="Reiniciar canción"
                  aria-label="Canción anterior"
                >
                  <SkipBack className="w-5 h-5 fill-current" />
                </button>

                {/* Botón Central Play / Pause (Dorado Metálico & Palo de Rosa Suave) */}
                <button
                  type="button"
                  onClick={toggleMusica}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center relative cursor-pointer shadow-[0_4px_14px_rgba(90,60,45,0.22)] transition transform hover:scale-105 active:scale-95 group"
                  style={{
                    background:
                      "linear-gradient(135deg, #E6C786 0%, #C5A059 45%, #B87C82 100%)",
                    boxShadow:
                      "0 0 0 2px rgba(255, 255, 255, 0.95), 0 0 0 3.5px #C5A059, 0 6px 16px rgba(197, 160, 89, 0.35)",
                  }}
                  title={reproduciendo ? "Pausar música" : "Reproducir música"}
                  aria-label="Play / Pausa"
                >
                  {reproduciendo ? (
                    <Pause className="w-5 h-5 sm:w-6 sm:h-6 text-white fill-current drop-shadow-sm" />
                  ) : (
                    <Play className="w-5 h-5 sm:w-6 sm:h-6 text-white fill-current ml-0.5 drop-shadow-sm" />
                  )}
                </button>

                {/* Botón Siguiente */}
                <button
                  type="button"
                  onClick={() => {
                    if (audioRef.current) {
                      audioRef.current.currentTime = 0;
                      if (!reproduciendo) {
                        audioRef.current.play().then(() => setReproduciendo(true)).catch(() => {});
                      }
                    }
                  }}
                  className="p-1.5 text-[#B89356] hover:text-[#9A7432] active:scale-90 transition cursor-pointer"
                  title="Siguiente pista"
                  aria-label="Siguiente pista"
                >
                  <SkipForward className="w-5 h-5 fill-current" />
                </button>

                {/* Filigrana derecha */}
                <div className="flex items-center flex-1 justify-start">
                  <svg
                    className="w-16 sm:w-24 h-5 text-[#C5A059] transform -scale-x-100"
                    viewBox="0 0 100 20"
                    fill="none"
                    stroke="currentColor"
                  >
                    <path
                      d="M10 10h60M70 10c4 0 7-3 9-5s4-3 6-3 4 2 4 4-2 5-5 5c-3 0-5-2-6-4M70 10c4 0 7 3 9 5s4 3 6 3 4-2 4-4-2-5-5-5c-3 0-5 2-6 4"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                    <circle cx="95" cy="10" r="2" fill="#C5A059" />
                    <circle cx="5" cy="10" r="1.5" fill="#C5A059" />
                  </svg>
                </div>
              </div>

              {/* Texto de llamada a la acción */}
              <p
                className="std-cat-subtitulo mt-2.5 text-[13px] uppercase tracking-[0.25em] font-semibold text-[#8C6B38] text-center"
                style={{ fontFamily: "var(--std-font-body, 'Cormorant Garamond', Georgia, serif)" }}
              >
                {reproduciendo ? musicaSonando : musicaPresiona}
              </p>
              {/* Título de la canción (campo `musicaTitulo` del admin): solo si tiene valor. */}
              {data.musicaTitulo && (
                <p
                  className="std-cat-texto mt-1 text-[13px] italic text-[#8C6B38] text-center"
                  style={{ fontFamily: "var(--std-font-body, 'Cormorant Garamond', Georgia, serif)" }}
                >
                  {data.musicaTitulo}
                </p>
              )}
            </div>
            )}

            {/* 2. LA CORONA CENTRADA */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/save-the-date/corona.webp"
              alt="Corona Real"
              className="galeria-corona w-[120px] h-auto object-contain mb-3.5"
              style={{
                filter: "drop-shadow(0 4px 8px rgba(90, 60, 45, 0.18))",
              }}
            />

            {/* 3. GALERÍA: 2 FOTOS VISIBLES + DESLIZAMIENTO HORIZONTAL SI HAY MÁS */}
            {/* El flag mostrarGaleria estaba en el modelo pero el componente no lo leía. */}
            {data.mostrarGaleria && (() => {
              const fotos = (data.galeriaFotosUrls || []).filter(Boolean);
              const lista =
                fotos.length > 0
                  ? fotos
                  : [
                      "/assets/save-the-date/save1.webp",
                      "/assets/save-the-date/save2.webp",
                      "/assets/save-the-date/save3.webp",
                    ];
              return (
                <div
                  className="galeria-grid flex gap-[5px] w-[94%] max-w-[440px] mx-auto overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  style={{ WebkitOverflowScrolling: "touch" }}
                >
                  {lista.map((src, idx) => (
                    <div
                      key={`${idx}-${src}`}
                      className={`relative aspect-[3/5] overflow-hidden rounded-[2px] border border-[rgba(197,160,89,0.55)] shadow-[0_6px_14px_rgba(60,40,35,0.15)] group bg-white/40 shrink-0 snap-start basis-[calc(50%-2.5px)] ${
                        lista.length === 1 ? "mx-auto" : ""
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={`${nombreFestejada} - ${idx + 1}`}
                        className="galeria-foto w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        draggable={false}
                      />
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* 4. CIERRE INFERIOR CON GUIRNALDA FLORAL DE BORDE A BORDE */}
            <div className="w-full overflow-hidden flex justify-center mt-3 sm:mt-4 -mb-6 sm:-mb-8 relative z-20 pointer-events-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/save-the-date/flores.webp"
                alt="Divisor Floral"
                className="galeria-flores w-[104%] max-w-none -ml-[2%] block object-cover"
                style={{
                  filter: "drop-shadow(0 6px 12px rgba(60, 40, 35, 0.14))",
                }}
              />
            </div>
          </section>

          {/* ============================================================ */}
          {/* SECCIONES POSTERIORES: CALENDARIO (SECCIÓN 3) -> COUNTDOWN -> RSVP */}
          {/* ============================================================ */}
          <div className="max-w-md mx-auto px-4 space-y-8 pt-8 sm:pt-10">
            {/* ============================================================ */}
            {/* SECCIÓN 3: CALENDARIO */}
            {/* ============================================================ */}
            {data.mostrarCalendario && (
              <section
                className="flex flex-col items-center py-4 rounded-2xl"
                style={
                  hasCustomBg(data.bgCalendario, ["#43131E"])
                    ? getSectionBgStyle(data.bgCalendario, "#2C1F1B")
                    : undefined
                }
              >
                {/* 1. TÍTULO 'RESERVA LA FECHA' / 'SAVE THE DATE' FUERA Y ARRIBA DE CALENDARIO.PNG */}
                <div className="w-full text-center mb-3 sm:mb-4">
                  <h2
                    className="std-cat-subtitulo text-sm sm:text-base uppercase tracking-[0.22em] text-[#7A5C32] font-semibold"
                    style={{ fontFamily: "var(--std-font-body, 'Cormorant Garamond', Georgia, serif)" }}
                  >
                    {tituloCalendario}
                  </h2>
                  {fechaTextoVisible !== "" && (
                    <p className="std-cat-texto text-xs text-[#7A5C32] mt-1">{fechaTextoVisible}</p>
                  )}
                </div>

                {/* 2. TARJETA CALENDARIO CON MARCO ELEGANTE (calendario.webp) */}
                <div className="relative w-full max-w-[340px] rounded-[30px] overflow-hidden shadow-xl p-6 sm:p-7 flex flex-col items-center">
                  {/* Marco gráfico de fondo decorativo */}
                  <div
                    className="absolute inset-0 -z-10"
                    style={{
                      backgroundImage: "url('/assets/save-the-date/calendario.webp')",
                      backgroundSize: "100% 100%",
                      backgroundPosition: "center",
                    }}
                  />

                  {/* Mes en Great Vibes (3.5rem, color #7a5c32) */}
                  <span
                    className="text-[3rem] sm:text-[3.5rem] leading-none text-[#7A5C32] block -mt-1"
                    style={{ fontFamily: "var(--std-font-title, 'Great Vibes', cursive)" }}
                  >
                    {nombreMes}
                  </span>

                  {/* Año con líneas doradas a los lados */}
                  <div className="flex items-center justify-center gap-3 text-xs font-serif tracking-[0.25em] text-[#C5A059] font-medium mt-1 mb-3">
                    <span className="h-px w-7 bg-gradient-to-r from-transparent to-[#C5A059]" />
                    <span>{anio}</span>
                    <span className="h-px w-7 bg-gradient-to-l from-transparent to-[#C5A059]" />
                  </div>

                  {/* Cuadrícula interactiva del mes: Días de 3 letras */}
                  <div className="w-[86%] max-w-[250px] mx-auto">
                    <div className="grid grid-cols-7 gap-1 text-center font-bold text-[11px] sm:text-[11.5px] text-[#A68A68] tracking-wider mb-2 uppercase">
                      {diasSemanaHeaders.map((header) => (
                        <span key={header}>{header}</span>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center text-xs">
                      {matrizDias.map((dia, idx) => {
                        if (dia === null) {
                          return <div key={`empty-${idx}`} className="h-8" />;
                        }

                        const esElDia = dia === diaEvento;

                        return (
                          <div
                            key={`dia-${dia}`}
                            className={`h-8 flex items-center justify-center text-xs relative ${
                              esElDia
                                ? "text-[#7A5C32] font-bold"
                                : "text-[#5C4538] font-medium"
                            }`}
                          >
                            {/* Día 18: Contorno de corazón dorado/rosado en SVG */}
                            {esElDia && (
                              <svg
                                className="absolute inset-0 w-full h-full text-[#B87C82] pointer-events-none drop-shadow-xs"
                                viewBox="0 0 24 24"
                                fill="rgba(184, 124, 130, 0.12)"
                                stroke="#B87C82"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                              </svg>
                            )}
                            <span className="relative z-10">{dia}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 3. BOTONES DE CALENDARIO FUERA DE LA TARJETA + UBICACIÓN */}
                <div className="w-full max-w-[340px] mt-4 flex flex-col items-center gap-2.5">
                  {/* Ubicación */}
                  {data.ciudad && (
                    <div className="std-cat-texto inline-flex items-center gap-1.5 text-sm text-[#7A5C32] font-medium tracking-wide">
                      <MapPin className="w-3.5 h-3.5 text-[#C5A059]" />
                      <span>{data.ciudad}</span>
                    </div>
                  )}

                  {/* Botones translúcidos con borde dorado fino */}
                  <div
                    className="std-cat-texto flex flex-row items-center justify-center gap-2"
                    style={{ width: "calc(100% / var(--std-scale-body, 1))" }}
                  >
                    <a
                      href={generateGoogleCalendarUrl({
                        titulo: `Save the Date · ${nombreFestejada}`,
                        descripcion: descripcionCalendario,
                        fechaInicio: fechaObj,
                        ciudad: data.ciudad || "Salón de Eventos",
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-white/70 backdrop-blur-md text-[#7A5C32] font-medium text-[13px] border border-[#C5A059]/45 shadow-xs hover:bg-white/95 hover:border-[#C5A059] transition active:scale-95"
                    >
                      <CalendarPlus className="w-3.5 h-3.5 text-[#C5A059]" />
                      <span>Google Calendar</span>
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        downloadIcsFile({
                          titulo: `Save the Date · ${nombreFestejada}`,
                          descripcion: descripcionCalendario,
                          fechaInicio: fechaObj,
                          ciudad: data.ciudad || "Salón de Eventos",
                        })
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-white/70 backdrop-blur-md text-[#7A5C32] font-medium text-[13px] border border-[#C5A059]/45 shadow-xs hover:bg-white/95 hover:border-[#C5A059] transition active:scale-95 cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5 text-[#C5A059]" />
                      <span>Apple / Outlook (.ics)</span>
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* ============================================================ */}
            {/* SECCIÓN ARREGLO: solo la foto, sin título (interlínea / separación de sección) */}
            {/* ============================================================ */}
            {data.mostrarArreglo !== false && data.arregloFotoUrl && (
              <section
                className="w-full"
                style={
                  hasCustomBg(data.bgArreglo, ["#43131E"])
                    ? getSectionBgStyle(data.bgArreglo, "#2C1F1B")
                    : undefined
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={data.arregloFotoUrl} alt="" className="w-full h-auto block" />
              </section>
            )}

            {/* ============================================================ */}
            {/* SECCIÓN CUENTA REGRESIVA (SIN BLOQUE SÓLIDO VINO) */}
            {/* 'Solo Faltan...' / 'Countdown...' en Great Vibes + números sobre satén champagne en #5c4538 */}
            {/* ============================================================ */}
            {data.mostrarContador && (
              <section
                className="text-center pt-2 pb-2 space-y-3 rounded-2xl"
                style={
                  hasCustomBg(data.bgContador, ["#43131E"])
                    ? getSectionBgStyle(data.bgContador, "#2C1F1B")
                    : undefined
                }
              >
                <h3
                  className="std-cat-titulo text-4xl sm:text-5xl text-[#7A5C32] leading-tight"
                  style={{ fontFamily: "var(--std-font-title, 'Great Vibes', cursive)" }}
                >
                  {tituloContador}
                </h3>

                <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-[340px] mx-auto pt-1">
                  <div className="flex flex-col items-center justify-center py-2.5 px-1 rounded-2xl bg-white/40 backdrop-blur-xs border border-[#C5A059]/25 shadow-xs">
                    <span className="std-cat-texto font-serif text-3xl sm:text-4xl font-normal text-[#5C4538] leading-none">
                      {tiempo.dias}
                    </span>
                    <span className="std-cat-subtitulo text-[11.5px] uppercase tracking-widest text-[#8C6B38] font-medium mt-1.5">
                      {labelDias}
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center py-2.5 px-1 rounded-2xl bg-white/40 backdrop-blur-xs border border-[#C5A059]/25 shadow-xs">
                    <span className="std-cat-texto font-serif text-3xl sm:text-4xl font-normal text-[#5C4538] leading-none">
                      {tiempo.horas}
                    </span>
                    <span className="std-cat-subtitulo text-[11.5px] uppercase tracking-widest text-[#8C6B38] font-medium mt-1.5">
                      {labelHoras}
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center py-2.5 px-1 rounded-2xl bg-white/40 backdrop-blur-xs border border-[#C5A059]/25 shadow-xs">
                    <span className="std-cat-texto font-serif text-3xl sm:text-4xl font-normal text-[#5C4538] leading-none">
                      {tiempo.minutos}
                    </span>
                    <span className="std-cat-subtitulo text-[11.5px] uppercase tracking-widest text-[#8C6B38] font-medium mt-1.5">
                      {labelMin}
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center py-2.5 px-1 rounded-2xl bg-white/40 backdrop-blur-xs border border-[#C5A059]/25 shadow-xs">
                    <span className="std-cat-texto font-serif text-3xl sm:text-4xl font-normal text-[#5C4538] leading-none">
                      {tiempo.segundos}
                    </span>
                    <span className="std-cat-subtitulo text-[11.5px] uppercase tracking-widest text-[#8C6B38] font-medium mt-1.5">
                      {labelSeg}
                    </span>
                  </div>
                </div>
              </section>
            )}


          {/* ============================================================ */}
          {/* SECCIÓN RSVP — el mismo formulario de la invitación principal
              (DynamicRsvpForm): misma lista de invitados y mismo dashboard.
              Sin evento vinculado (demos) no se muestra nada. En la vista
              previa del editor se muestra con preview (sin enviar nada). */}
          {/* ============================================================ */}
          {mostrarRsvp && (data.eventoSlug || preview) && (
            <section
              className="w-full px-5 pt-2 pb-4 rounded-2xl"
              style={
                hasCustomBg(data.bgPreRsvp, ["#43131E"])
                  ? getSectionBgStyle(data.bgPreRsvp, "#2C1F1B")
                  : undefined
              }
            >
              {preview && !data.eventoSlug && (
                <p
                  className="text-center text-[11px] tracking-wide pb-3"
                  style={{ color: "rgba(44, 31, 27, 0.55)" }}
                >
                  {idioma === "EN"
                    ? "No invitation linked — the form will use the linked invitation's guest list once you link it."
                    : "Sin invitación vinculada — el formulario usará la lista de la invitación cuando la vincules."}
                </p>
              )}
              <DynamicRsvpForm
                slug={data.eventoSlug || data.slug || "preview"}
                eventTitle={data.titulo}
                eventDate={data.fechaEvento}
                ceremoniaMapUrl={data.eventoCeremoniaMapUrl}
                recepcionMapUrl={data.eventoRecepcionMapUrl}
                telefonoWhatsapp={data.telefonoWhatsapp}
                deadlineText={rsvpProps.deadlineText}
                deadlineTextEn={rsvpProps.deadlineTextEn}
                rsvpTitulo={rsvpProps.rsvpTitulo}
                rsvpTituloEn={rsvpProps.rsvpTituloEn}
                rsvpSubtitulo={rsvpProps.rsvpSubtitulo}
                rsvpSubtituloEn={rsvpProps.rsvpSubtituloEn}
                rsvpTelefonoTitulo={rsvpProps.rsvpTelefonoTitulo}
                rsvpTelefonoTituloEn={rsvpProps.rsvpTelefonoTituloEn}
                  textos={rsvpProps.textos}
                  fuente="save-the-date"
                lang={idioma === "EN" ? "en" : "es"}
                modalidadRsvp={data.eventoModalidadRsvp || undefined}
                maxPasesPorInvitado={data.eventoMaxPases ?? undefined}
                permitirConfirmacionTelefono={data.eventoPermitirTelefono !== false}
                preview={preview}
              />
            </section>
          )}

          {/* SECCIÓN 7 · DESPEDIDA */}
          {mostrarDespedida && (
            <section
              className="relative w-full py-12 px-5 flex flex-col items-center text-center overflow-hidden mt-6 rounded-2xl"
            >
              {despedidaFoto && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={despedidaFoto}
                  alt={nombreFestejada}
                  className={`absolute inset-0 w-full h-full object-cover object-center ${
                    despedidaBn ? "grayscale" : ""
                  }`}
                />
              )}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundColor: despedidaOverlayColor,
                  opacity: despedidaOpacity,
                }}
              />
              <div className="relative z-10 flex flex-col items-center space-y-3">
                {despedidaLabel && (
                  <p className="std-cat-subtitulo text-xs uppercase tracking-[0.26em] text-[#FAF6F0]/90 font-medium">
                    {despedidaLabel}
                  </p>
                )}
                {despedida && (
                  <p
                    className="std-cat-titulo text-4xl sm:text-5xl text-[#FAF6F0] leading-tight"
                    style={{ fontFamily: "var(--std-font-title, 'Great Vibes', cursive)" }}
                  >
                    {despedida}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  className="mt-2 inline-flex items-center gap-2 px-6 py-2 rounded-full border border-[#FAF6F0]/75 bg-black/25 text-[11.5px] uppercase tracking-[0.24em] text-[#FAF6F0] hover:bg-white/15 transition cursor-pointer"
                >
                  ↑ {volverArribaTxt}
                </button>
              </div>
            </section>
          )}

          {/* Pie de página con Branding Elegante Click & Love */}
          <footer className="w-full pt-7 pb-12 px-5 flex flex-col items-center text-center">
            <p
              className="font-serif font-semibold text-[0.85rem] tracking-[0.22em] uppercase"
              style={{ color: "#6e5641" }}
            >
              {nombreFestejada} · {idioma === "EN" ? (data.subtituloEn || "MY SWEET FIFTEEN").toUpperCase() : (data.subtitulo || "MIS QUINCE AÑOS").toUpperCase()}
            </p>

            <div
              className="w-12 h-px my-3"
              style={{ backgroundColor: "rgba(197, 160, 89, 0.55)" }}
            />

            <a
              href="https://clickandlove.app?utm_source=invitacion&utm_medium=footer"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-col items-center gap-1.5 px-5 py-2.5 rounded-2xl transition-all duration-300 group hover:-translate-y-0.5 hover:shadow-md"
              style={{
                backgroundColor: "rgba(253, 249, 244, 0.75)",
                backdropFilter: "blur(6px)",
                border: "1px solid rgba(197, 160, 89, 0.35)",
                boxShadow: "0 4px 14px rgba(110, 86, 65, 0.08)",
              }}
              aria-label={idioma === "EN" ? "Craft digital invitation at Click and Love" : "Crear invitación digital en Click and Love"}
            >
              <span
                className="text-[0.68rem] tracking-wider uppercase font-medium"
                style={{ color: "#8a735c" }}
              >
                {idioma === "EN" ? "Digital invitation crafted by" : "Invitación digital creada por"}
              </span>
              <img
                src="/assets/logo-lockup.png"
                alt="Click and Love - Interactive Website Invitations"
                className="w-[140px] max-w-[145px] h-auto object-contain opacity-90 group-hover:opacity-100 transition-opacity duration-300"
              />
            </a>
          </footer>
        </div>
        </div>
      )}
    </div>
  );
}
