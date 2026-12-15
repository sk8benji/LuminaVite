"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Calendar,
  Clock,
  Sparkles,
  MapPin,
  CalendarPlus,
  Volume2,
  VolumeX,
  Share2,
  ChevronDown,
  ChevronRight,
  Play,
  Pause,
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
    // Posición del bloque de título del hero ("arriba" | "centro" | "abajo").
    tituloPosicion?: string | null;
    // Sección "Arreglo": foto divisora entre calendario y countdown.
    arregloFotoUrl?: string | null;
    mostrarArreglo?: boolean;
  } & TextosStdData;
  skipIntro?: boolean;
  /** Vista previa del editor: la confirmación no se envía a la API. */
  preview?: boolean;
}

export default function CoquettePinkSaveTheDate({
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

  // Nombre de la niña (por defecto "Melissa Cardenas")
  const nombreFestejada = data.titulo || "Melissa Cardenas";
  // Posición del bloque de título del hero abierto: inválido/vacío = "abajo" (lo de hoy).
  const tituloPosicion =
    data.tituloPosicion === "arriba" || data.tituloPosicion === "centro"
      ? data.tituloPosicion
      : "abajo";
  const fotoPrincipal =
    data.fotoPortadaUrl || "/assets/save-the-date/coquette-pink/principal2.jpeg";

  // Seguimiento de tiempo de audio para el reproductor en Section 1
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Progreso de scroll horizontal en la galería
  const galleryScrollRef = useRef<HTMLDivElement | null>(null);
  const [galleryProgress, setGalleryProgress] = useState(0);

  const handleGalleryScroll = () => {
    const el = galleryScrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setGalleryProgress(0);
      return;
    }
    setGalleryProgress(Math.min(1, Math.max(0, el.scrollLeft / maxScroll)));
  };

  // Scroll suave para efecto parallax sutil en la galería
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration || 0);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
    };
  }, []);

  const formatAudioTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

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
  const heroTitulo = textoTitulo("heroTituloEs", "heroTituloEn");
  const galeriaTitulo = textoTitulo("galeriaTituloEs", "galeriaTituloEn");
  const galeriaPista = textoUi("galeriaPistaEs", "galeriaPistaEn");
  // El divisor es un solo campo, igual en ambos idiomas.
  const divisorGaleria = textoTitulo("divisorGaleria", "divisorGaleria");
  const despedida = textoTitulo("despedidaEs", "despedidaEn");
  const despedidaLabel = textoTitulo("despedidaLabelEs", "despedidaLabelEn");
  const volverArribaTxt = textoUi("volverArribaEs", "volverArribaEn");
  const botonEnviarEs = data.botonEnviarEs || "CONFIRMAR ANTICIPADAMENTE";
  const botonEnviarEn = data.botonEnviarEn || "CONFIRM EARLY RSVP";
  const mostrarHero = data.mostrarHero !== "false";
  const mostrarRsvp = data.mostrarRsvp !== "false";
  const mostrarDespedida = data.mostrarDespedida !== "false";
  const {
    fotoUrl: despedidaFoto,
    overlayColor: despedidaOverlayColor,
    overlayOpacity: despedidaOpacity,
    isGrayscale: despedidaBn,
  } = resolveDespedidaBg(data, "#121013");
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
      className={`min-h-screen text-[#FAF6F0] antialiased relative overflow-x-clip overflow-y-visible selection:bg-[#E8B4C4] selection:text-[#121013] ${
        sobreAbierto ? "pb-24" : "pb-0"
      }`}
      style={{
        ...getTypographyVars(data),
        ...getFontVars(data),
        backgroundColor: sobreAbierto ? "#121013" : "#F9EEF0",
        overflowX: "clip",
        fontFamily: "var(--std-font-body, 'Cormorant Garamond', Georgia, serif)",
      }}
    >
      {/* Fuentes y colores elegidos; vacío = default del template */}
      {tipografiaCss ? (
        <style dangerouslySetInnerHTML={{ __html: tipografiaCss }} />
      ) : null}
      <style jsx>{`
        h1:not(.std-cat-subtitulo) { font-size: calc(clamp(2.2rem, 6vw, 3.6rem) * var(--std-scale-title, 1)); }
        h2:not(.std-cat-subtitulo) { font-size: calc(clamp(1.6rem, 4.5vw, 2.5rem) * var(--std-scale-title, 1)); }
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
        className="fixed top-3.5 right-3.5 sm:top-5 sm:right-5 z-50 flex items-center bg-white/90 backdrop-blur-md border border-[#D4A39A]/60 ring-1 ring-[#C9958C]/30 rounded-full p-0.5 shadow-[0_4px_16px_rgba(184,122,132,0.16)] transition hover:shadow-lg"
      >
        <button
          type="button"
          onClick={() => setIdioma("EN")}
          className={`px-3 py-1 rounded-full text-[11px] font-bold tracking-wider transition-all cursor-pointer ${
            idioma === "EN"
              ? "bg-[#B87A84] text-white shadow-xs"
              : "text-[#5A4648] hover:text-[#B87A84]"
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
              ? "bg-[#B87A84] text-white shadow-xs"
              : "text-[#5A4648] hover:text-[#B87A84]"
          }`}
          title="Cambiar a Español"
        >
          ES
        </button>
      </aside>
      {/* Audio Element Oculto */}
      {data.musicaUrl && (
        <audio ref={audioRef} src={data.musicaUrl} preload="auto" loop />
      )}


      {/* ============================================================== */}
      {/* 1. PRIMERA SECCIÓN: HERO FULL-BLEED + SOBRE CERRADO / HERO REVELADO */}
      {/* ============================================================== */}
      {(mostrarHero || !sobreAbierto) && (
      <section
        className={`relative h-[100dvh] max-h-[100dvh] flex flex-col items-center px-0 pt-0 pb-4 overflow-hidden ${
          tituloPosicion === "arriba" ? "justify-start" : tituloPosicion === "centro" ? "justify-center" : "justify-end"
        }`}
        style={
          !sobreAbierto && hasCustomBg(data.bgSobre, ["#4A1420"])
            ? getSectionBgStyle(data.bgSobre, "#F9EEF0")
            : sobreAbierto && hasCustomBg(data.bgHero, ["#43131E"])
              ? getSectionBgStyle(data.bgHero, "#121013")
              : undefined
        }
      >
        {/* FOTO FULL-BLEED A PANTALLA COMPLETA */}
        <div className={`absolute inset-0 w-full ${sobreAbierto ? "h-full" : "h-[68svh] sm:h-[72svh]"} transition-all duration-1000 overflow-hidden z-0`}>
          {/* Foto 1: Estado Sobre Cerrado (principal.jpeg) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={fotoPrincipal}
            alt={nombreFestejada}
            className={`w-full h-full object-cover object-[center_20%] absolute inset-0 transition-opacity duration-1000 ${
              sobreAbierto ? "opacity-0 pointer-events-none" : "opacity-100"
            }`}
            style={{
              filter: "contrast(1.05) saturate(1.06)",
            }}
          />

          {/* Foto 2: Estado Sobre Abierto (main.jpg) - Centrado en sujeto para móviles */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.fotoSobreAbiertoUrl || "/assets/save-the-date/coquette-pink/main.jpg"}
            alt={nombreFestejada}
            className={`w-full h-full object-cover object-[center_15%] sm:object-[center_20%] absolute inset-0 transition-opacity duration-1000 ${
              sobreAbierto ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
            style={{
              filter: "contrast(1.05) saturate(1.06)",
            }}
          />

          {/* Difuminado cuando el sobre está CERRADO (hacia el fondo #F9EEF0) */}
          {!sobreAbierto && (
            <div
              className="absolute inset-x-0 bottom-0 h-32 sm:h-44 pointer-events-none transition-opacity duration-700"
              style={{
                background:
                  "linear-gradient(to bottom, rgba(249, 238, 240, 0) 0%, rgba(249, 238, 240, 0.6) 55%, rgba(249, 238, 240, 0.95) 85%, #F9EEF0 100%)",
              }}
            />
          )}

          {/* Degradado oscuro cuando el sobre está ABIERTO: acompaña a la
              posición del título para que el texto blanco se lea sobre la foto
              (abajo = inferior como hoy, arriba = superior, centro = banda central). */}
          {sobreAbierto && tituloPosicion === "abajo" && (
            <div
              className="absolute inset-x-0 bottom-0 h-64 sm:h-72 pointer-events-none animate-in fade-in duration-700"
              style={{
                background:
                  "linear-gradient(to top, rgba(15, 10, 12, 0.9) 0%, rgba(20, 12, 16, 0.65) 45%, rgba(25, 15, 20, 0.2) 75%, transparent 100%)",
              }}
            />
          )}
          {sobreAbierto && tituloPosicion === "arriba" && (
            <div
              className="absolute inset-x-0 top-0 h-64 sm:h-72 pointer-events-none animate-in fade-in duration-700"
              style={{
                background:
                  "linear-gradient(to bottom, rgba(15, 10, 12, 0.9) 0%, rgba(20, 12, 16, 0.65) 45%, rgba(25, 15, 20, 0.2) 75%, transparent 100%)",
              }}
            />
          )}
          {sobreAbierto && tituloPosicion === "centro" && (
            <div
              className="absolute inset-0 pointer-events-none animate-in fade-in duration-700"
              style={{
                background:
                  "linear-gradient(to bottom, transparent 0%, transparent 18%, rgba(15, 10, 12, 0.55) 38%, rgba(15, 10, 12, 0.65) 50%, rgba(15, 10, 12, 0.55) 62%, transparent 82%, transparent 100%)",
              }}
            />
          )}
        </div>

        {/* PARTE INFERIOR: ESTADO CERRADO (SOBRE) vs ESTADO ABIERTO (TÍTULO + NOMBRE + AUDIO PLAYER) */}
        {!sobreAbierto ? (
          <div
            className="w-full flex flex-col items-center justify-end relative px-4 z-10 pb-4 sm:pb-6 mt-auto"
            style={{
              maxWidth: "82%",
            }}
          >
            {/* Caligrafía "Save the Date" SOLO EN SOBRE CERRADO CON 10px HACIA EL SOBRE */}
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
                    fontFamily: "var(--std-font-title, 'Pinyon Script', 'Alex Brush', cursive)",
                    color: "#5A4648",
                    fontSize: "2.8rem",
                  }}
                >
                  {tituloSobre}
                </h2>
              )}
            </div>

            {/* SOBRE CERRADO CLICABLE */}
            <div
              onClick={abrirSobre}
              className={`w-full relative transition-all duration-700 transform flex flex-col items-center cursor-pointer hover:scale-102 active:scale-98 ${
                animandoSobre ? "scale-105 -translate-y-2 opacity-50" : ""
              }`}
            >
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
                  src="/assets/save-the-date/coquette-pink/sobre-cerrado-2.png"
                  alt="Sobre cerrado"
                  className="w-full max-w-[260px] sm:max-w-[280px] max-h-[32svh] object-contain transition-all duration-500"
                  style={{
                    filter:
                      "contrast(1.06) drop-shadow(0 12px 20px rgba(90, 60, 45, 0.22))",
                  }}
                />
              </div>
            </div>
          </div>
        ) : (
          /* ESTADO ABIERTO: SIN SOBRE, CON TÍTULO "JOIN US TO CELEBRATE", NOMBRE "MELISSA CARDENAS" Y REPRODUCTOR */
          <div
            className={`w-full flex flex-col items-center justify-end relative px-4 z-20 animate-in fade-in duration-700 ${
              tituloPosicion === "arriba" ? "pt-5 sm:pt-7" : tituloPosicion === "centro" ? "" : "pb-5 sm:pb-7"
            }`}
          >
            {/* Título: "join us to celebrate" */}
            {heroTitulo !== "" && (
              <p className="std-cat-subtitulo text-[11.5px] sm:text-[13px] uppercase tracking-[0.28em] text-white/90 font-medium text-center font-sans">
                {heroTitulo}
              </p>
            )}

            {/* Nombre: "Melissa Cardenas" */}
            <h1
              className="std-cat-titulo text-4xl sm:text-5xl md:text-6xl text-white font-normal leading-tight text-center mt-1 mb-3 drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)]"
              style={{ fontFamily: "var(--std-font-title, 'Pinyon Script', 'Alex Brush', cursive)" }}
            >
              ✦ {nombreFestejada} ✦
            </h1>

            {/* Subtítulo (como en Quince Rosado: bajo el nombre). */}
            <p className="std-cat-subtitulo text-[13px] uppercase tracking-[0.28em] text-white/85 font-medium text-center mb-3">
              {subtituloTarjeta}
            </p>

            {/* Reproductor de audio waveform estilo referencia */}
            {data.musicaUrl && (
              <div className="w-full max-w-[310px] sm:max-w-[340px] bg-black/45 backdrop-blur-md rounded-full px-3.5 py-1.5 border border-white/20 flex items-center gap-2.5 shadow-2xl mb-2.5">
                {/* Botón Play / Pause */}
                <button
                  type="button"
                  onClick={toggleMusica}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 hover:bg-white text-stone-900 flex items-center justify-center shrink-0 transition active:scale-95 shadow-xs cursor-pointer"
                  aria-label={reproduciendo ? "Pausar música" : "Reproducir música"}
                >
                  {reproduciendo ? (
                    <Pause className="w-3.5 h-3.5 fill-current text-[#4A3E40]" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current text-[#4A3E40] ml-0.5" />
                  )}
                </button>

                {/* Waveform animado */}
                <div className="flex-1 flex items-center justify-between gap-[2px] h-4 px-1 overflow-hidden">
                  {[14, 22, 16, 26, 30, 18, 28, 14, 24, 28, 20, 16, 26, 32, 18, 24, 14, 20].map((h, i) => (
                    <span
                      key={i}
                      className={`w-[2px] sm:w-[2.5px] rounded-full transition-all duration-300 ${
                        reproduciendo ? "bg-white animate-pulse" : "bg-white/45"
                      }`}
                      style={{
                        height: reproduciendo ? `${Math.max(5, (h * ((i % 3) + 1)) % 18 + 4)}px` : "5px",
                        animationDelay: `${i * 70}ms`,
                      }}
                    />
                  ))}
                </div>

                {/* Contador de tiempo */}
                <span className="text-[11.5px] text-white/80 tabular-nums font-mono shrink-0">
                  {formatAudioTime(currentTime)} / {formatAudioTime(duration || 287)}
                </span>
              </div>
            )}

            {/* Título de la canción (campo `musicaTitulo` del admin): solo si tiene valor. */}
            {data.musicaUrl && data.musicaTitulo && (
              <p className="std-cat-texto text-sm italic text-white/95 text-center mb-2.5 [text-shadow:0_1px_8px_rgba(0,0,0,0.65)]">
                {data.musicaTitulo}
              </p>
            )}

            {/* Botón para deslizar a detalles */}
            <div className="mt-1 animate-bounce">
              <button
                type="button"
                onClick={scrollHaciaDetalles}
                className="std-cat-texto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-[13px] font-medium text-white/95 border border-white/25 cursor-pointer transition active:scale-95 shadow-sm"
              >
                <span>{verDetalles}</span>
                <ChevronDown className="w-3.5 h-3.5 text-white/90" />
              </button>
            </div>
          </div>
        )}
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
          {/* SECCIÓN 2: GALERÍA EDITORIAL NEGRO & BLUSH (CAPTURED MOMENTS) */}
          {/* ============================================================ */}
          {(() => {
            const lista = (data.galeriaFotosUrls || []).filter(Boolean);
            if (!data.mostrarGaleria || lista.length === 0) return null;

            return (
              <section
                className="galeria-section relative w-full flex flex-col items-center py-12 sm:py-16 overflow-hidden"
                style={
                  hasCustomBg(data.bgGaleria, ["#43131E"])
                    ? getSectionBgStyle(data.bgGaleria, "#121013")
                    : { backgroundColor: "#121013" }
                }
              >
                {/* HEADER: Corona blanca + Título ivory + subtítulo blush pink con flecha */}
                <div className="w-full max-w-5xl mx-auto px-5 text-center mb-8 sm:mb-10 flex flex-col items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/save-the-date/coquette-pink/corona-white.png"
                    alt="Corona"
                    className="w-24 sm:w-28 h-auto object-contain mx-auto mb-2.5"
                    style={{
                      filter: "drop-shadow(0 4px 12px rgba(197, 160, 89, 0.25))",
                    }}
                  />
                  {galeriaTitulo !== "" && (
                    <h2
                      className="std-cat-titulo text-3xl sm:text-4xl italic font-normal leading-tight"
                      style={{
                        fontFamily: "var(--std-font-body, 'Cormorant Garamond', Georgia, serif)",
                        color: "#FAF6F0",
                      }}
                    >
                      {galeriaTitulo}
                    </h2>
                  )}

                  <div
                    className="inline-flex items-center justify-center gap-1 mt-2.5 text-[11.5px] sm:text-[11px] uppercase font-medium"
                    style={{
                      color: "#E8B4C4",
                      letterSpacing: "0.26em",
                    }}
                  >
                    <span>
                      {galeriaPista}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5" style={{ color: "#E8B4C4" }} />
                  </div>
                </div>

                {/* PHOTOS — ARCH SHAPE (999px 999px 0 0), 3:4, object-top, 1.5px solid #C5A059 */}
                <div className="w-full max-w-3xl mx-auto">
                  <div
                    ref={galleryScrollRef}
                    onScroll={handleGalleryScroll}
                    className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-4 sm:px-6 pb-3"
                    style={{ WebkitOverflowScrolling: "touch" }}
                  >
                    {lista.map((src, idx) => (
                      <div
                        key={`${idx}-${src}`}
                        className={`relative aspect-[3/4] w-[42vw] max-w-[170px] shrink-0 snap-start overflow-hidden group ${
                          lista.length === 1 ? "mx-auto" : ""
                        }`}
                        style={{
                          borderRadius: "999px 999px 0 0",
                          border: "1.5px solid #C5A059",
                          boxShadow:
                            "0 14px 32px rgba(0, 0, 0, 0.5), 0 4px 14px rgba(197, 160, 89, 0.14)",
                          WebkitMaskImage: "-webkit-radial-gradient(white, black)",
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`${nombreFestejada} - ${idx + 1}`}
                          className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                          draggable={false}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Thin scroll progress line under the strip */}
                  {lista.length > 2 && (
                    <div
                      className="w-28 sm:w-36 h-[2px] rounded-full overflow-hidden mx-auto mt-6"
                      style={{ backgroundColor: "rgba(237, 230, 221, 0.16)" }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-150"
                        style={{
                          backgroundColor: "#C5A059",
                          width: `${28 + galleryProgress * 72}%`,
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* DIVIDER BELOW THE GALLERY: SAVE THE DATE en ivory con líneas doradas */}
                {divisorGaleria !== "" && (
                <div className="w-full max-w-[360px] sm:max-w-[440px] mx-auto px-6 mt-10 sm:mt-12 flex items-center justify-center gap-4">
                  <span
                    className="flex-1 h-px"
                    style={{ backgroundColor: "rgba(197, 160, 89, 0.55)" }}
                  />
                  <span
                    className="std-cat-subtitulo text-[12px] sm:text-[11.5px] uppercase tracking-[0.3em] font-medium shrink-0"
                    style={{
                      fontFamily: "var(--std-font-body, 'Cormorant Garamond', Georgia, serif)",
                      color: "#FAF6F0",
                    }}
                  >
                    {divisorGaleria}
                  </span>
                  <span
                    className="flex-1 h-px"
                    style={{ backgroundColor: "rgba(197, 160, 89, 0.55)" }}
                  />
                </div>
                )}
              </section>
            );
          })()}

          {/* ============================================================ */}
          {/* SECCIONES POSTERIORES: CALENDARIO (SECCIÓN 3) -> COUNTDOWN -> RSVP */}
          {/* ============================================================ */}
          <div className="max-w-md mx-auto px-4 space-y-10 pt-10 sm:pt-12">
            {/* ============================================================ */}
            {/* SECCIÓN 3: CALENDARIO (TARJETA IVORY FLOTANDO EN #121013) */}
            {/* ============================================================ */}
            {data.mostrarCalendario && (
              <section
                className="flex flex-col items-center py-6 rounded-2xl"
                style={
                  hasCustomBg(data.bgCalendario, ["#43131E"])
                    ? getSectionBgStyle(data.bgCalendario, "#121013")
                    : undefined
                }
              >
                {/* Título del calendario (como en Quince Rosado) + texto visible de fecha. */}
                <div className="w-full text-center mb-4">
                  {tituloCalendario !== "" && (
                    <h2
                      className="std-cat-subtitulo text-sm sm:text-base uppercase tracking-[0.22em] font-semibold"
                      style={{ fontFamily: "var(--std-font-body, 'Cormorant Garamond', Georgia, serif)", color: "#FAF6F0" }}
                    >
                      {tituloCalendario}
                    </h2>
                  )}
                  {fechaTextoVisible !== "" && (
                    <p className="std-cat-texto text-xs mt-1" style={{ color: "rgba(250, 246, 240, 0.75)" }}>{fechaTextoVisible}</p>
                  )}
                </div>

                {/* TARJETA CALENDARIO ÚNICA (max-w 340px, rounded 24px, border 1px #C5A059) */}
                <div
                  className="relative w-full max-w-[340px] rounded-[24px] overflow-hidden p-6 sm:p-7 pt-6 pb-8 flex flex-col items-center"
                  style={{
                    backgroundColor: "#FAF6F0",
                    border: "1px solid #C5A059",
                    boxShadow: "0 20px 50px rgba(0, 0, 0, 0.5)",
                  }}
                >
                  {/* Textura sutil de seda rosa a muy baja opacidad */}
                  <div
                    className="absolute inset-0 pointer-events-none opacity-[0.14]"
                    style={{
                      backgroundImage: "url('/assets/save-the-date/coquette-pink/bg-rose-silk.jpeg')",
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  />

                  {/* Mes en script grande, negro cálido #1A1216 */}
                  <span
                    className="relative z-10 text-[3.1rem] sm:text-[3.5rem] leading-none block mt-1"
                    style={{
                      fontFamily: "var(--std-font-title, 'Pinyon Script', 'Alex Brush', cursive)",
                      color: "#1A1216",
                    }}
                  >
                    {nombreMes}
                  </span>

                  {/* Año en small caps dorado #C5A059 con espaciado */}
                  <span
                    className="relative z-10 text-sm sm:text-base uppercase font-medium tracking-[0.28em] mt-1.5 mb-5"
                    style={{ color: "#C5A059" }}
                  >
                    {anio}
                  </span>

                  {/* Cuadrícula del mes */}
                  <div className="relative z-10 w-[88%] max-w-[260px] mx-auto">
                    <div
                      className="grid grid-cols-7 gap-1 text-center font-semibold text-[11px] sm:text-[11.5px] tracking-wider mb-2 uppercase"
                      style={{ color: "#9A8A90" }}
                    >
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
                              esElDia ? "font-bold" : "font-medium"
                            }`}
                            style={{ color: "#1A1216" }}
                          >
                            {/* Día del evento con contorno de corazón rosa #E8B4C4 */}
                            {esElDia && (
                              <svg
                                className="absolute inset-0 w-full h-full pointer-events-none"
                                viewBox="0 0 24 24"
                                fill="rgba(232, 180, 196, 0.16)"
                                stroke="#E8B4C4"
                                strokeWidth="1.6"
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

                  {/* Objeto decorativo 3: Pequeño detalle floral solo en la esquina inferior a baja opacidad */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/save-the-date/coquette-pink/flores.png"
                    alt=""
                    aria-hidden="true"
                    className="absolute -bottom-2 -right-3 w-28 h-auto object-contain opacity-30 pointer-events-none select-none z-0"
                  />
                </div>

                {/* DEBAJO DE LA TARJETA (SOBRE EL FONDO NEGRO #121013) */}
                <div className="w-full max-w-[340px] mt-6 flex flex-col items-center gap-3.5">
                  {/* Ubicación en ivory #FAF6F0 con pin dorado #C5A059 */}
                  {data.ciudad && (
                    <div
                      className="std-cat-texto inline-flex items-center gap-1.5 text-sm font-medium tracking-wide"
                      style={{ color: "#FAF6F0" }}
                    >
                      <MapPin className="w-3.5 h-3.5" style={{ color: "#C5A059" }} />
                      <span>{data.ciudad}</span>
                    </div>
                  )}

                  {/* Dos botones lado a lado: fondo transparente, borde 1px dorado #C5A059, texto ivory #FAF6F0 */}
                  <div
                    className="std-cat-texto flex flex-row items-center justify-center gap-2.5"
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
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-transparent font-medium text-[13px] transition hover:bg-white/5 active:scale-95"
                      style={{
                        border: "1px solid #C5A059",
                        color: "#FAF6F0",
                      }}
                    >
                      <CalendarPlus className="w-3.5 h-3.5" style={{ color: "#C5A059" }} />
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
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-transparent font-medium text-[13px] transition hover:bg-white/5 active:scale-95 cursor-pointer"
                      style={{
                        border: "1px solid #C5A059",
                        color: "#FAF6F0",
                      }}
                    >
                      <Calendar className="w-3.5 h-3.5" style={{ color: "#C5A059" }} />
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
                    ? getSectionBgStyle(data.bgArreglo, "#121013")
                    : undefined
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={data.arregloFotoUrl} alt="" className="w-full h-auto block" />
              </section>
            )}

            {/* ============================================================ */}
            {/* SECCIÓN CUENTA REGRESIVA (TEXTO IVORY SOBRE FONDO NEGRO #121013) */}
            {/* ============================================================ */}
            {data.mostrarContador && (
              <section
                className="text-center pt-2 pb-2 space-y-4 rounded-2xl"
                style={
                  hasCustomBg(data.bgContador, ["#43131E"])
                    ? getSectionBgStyle(data.bgContador, "#121013")
                    : undefined
                }
              >
                <h3
                  className="std-cat-titulo text-4xl sm:text-5xl leading-tight"
                  style={{
                    fontFamily: "var(--std-font-title, 'Pinyon Script', 'Alex Brush', cursive)",
                    color: "#FAF6F0",
                  }}
                >
                  {tituloContador}
                </h3>

                <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-[340px] mx-auto pt-1">
                  <div
                    className="flex flex-col items-center justify-center py-3.5 px-1 rounded-2xl"
                    style={{
                      backgroundColor: "rgba(250, 246, 240, 0.04)",
                      border: "1px solid rgba(197, 160, 89, 0.45)",
                    }}
                  >
                    <span
                      className="std-cat-texto text-3xl sm:text-4xl font-normal leading-none"
                      style={{ fontFamily: "var(--std-font-body, 'Cormorant Garamond', serif)", color: "#FAF6F0" }}
                    >
                      {tiempo.dias}
                    </span>
                    <span
                      className="std-cat-subtitulo text-[11px] uppercase tracking-widest font-semibold mt-1.5"
                      style={{ color: "#E8B4C4" }}
                    >
                      {labelDias}
                    </span>
                  </div>

                  <div
                    className="flex flex-col items-center justify-center py-3.5 px-1 rounded-2xl"
                    style={{
                      backgroundColor: "rgba(250, 246, 240, 0.04)",
                      border: "1px solid rgba(197, 160, 89, 0.45)",
                    }}
                  >
                    <span
                      className="std-cat-texto text-3xl sm:text-4xl font-normal leading-none"
                      style={{ fontFamily: "var(--std-font-body, 'Cormorant Garamond', serif)", color: "#FAF6F0" }}
                    >
                      {tiempo.horas}
                    </span>
                    <span
                      className="std-cat-subtitulo text-[11px] uppercase tracking-widest font-semibold mt-1.5"
                      style={{ color: "#E8B4C4" }}
                    >
                      {labelHoras}
                    </span>
                  </div>

                  <div
                    className="flex flex-col items-center justify-center py-3.5 px-1 rounded-2xl"
                    style={{
                      backgroundColor: "rgba(250, 246, 240, 0.04)",
                      border: "1px solid rgba(197, 160, 89, 0.45)",
                    }}
                  >
                    <span
                      className="std-cat-texto text-3xl sm:text-4xl font-normal leading-none"
                      style={{ fontFamily: "var(--std-font-body, 'Cormorant Garamond', serif)", color: "#FAF6F0" }}
                    >
                      {tiempo.minutos}
                    </span>
                    <span
                      className="std-cat-subtitulo text-[11px] uppercase tracking-widest font-semibold mt-1.5"
                      style={{ color: "#E8B4C4" }}
                    >
                      {labelMin}
                    </span>
                  </div>

                  <div
                    className="flex flex-col items-center justify-center py-3.5 px-1 rounded-2xl"
                    style={{
                      backgroundColor: "rgba(250, 246, 240, 0.04)",
                      border: "1px solid rgba(197, 160, 89, 0.45)",
                    }}
                  >
                    <span
                      className="std-cat-texto text-3xl sm:text-4xl font-normal leading-none"
                      style={{ fontFamily: "var(--std-font-body, 'Cormorant Garamond', serif)", color: "#FAF6F0" }}
                    >
                      {tiempo.segundos}
                    </span>
                    <span
                      className="std-cat-subtitulo text-[11px] uppercase tracking-widest font-semibold mt-1.5"
                      style={{ color: "#E8B4C4" }}
                    >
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
                  ? getSectionBgStyle(data.bgPreRsvp, "#121013")
                  : undefined
              }
            >
              {preview && !data.eventoSlug && (
                <p
                  className="text-center text-[11px] tracking-wide pb-3"
                  style={{ color: "rgba(250, 246, 240, 0.55)" }}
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
                primaryColor="#C8A97E"
                accentBgColor="bg-[#1E1C1D]"
                temaOscuro
                botonTexto={botonEnviarEs}
                botonTextoEn={botonEnviarEn}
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

          {/* SECCIÓN 7 · DESPEDIDA + FOOTER */}
          {mostrarDespedida && (
            <section
              className="relative w-full py-12 px-5 flex flex-col items-center text-center overflow-hidden rounded-2xl"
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
              <div className="relative z-10 flex flex-col items-center">
                <div
                  className="w-12 h-px my-3"
                  style={{ backgroundColor: "rgba(197, 160, 89, 0.7)" }}
                />
                {despedidaLabel && (
                  <p className="std-cat-subtitulo text-xs uppercase tracking-[0.28em] text-[#FAF6F0]/85 mb-2">
                    {despedidaLabel}
                  </p>
                )}
                {despedida !== "" && (
                  <p
                    className="std-cat-titulo text-3xl sm:text-[2.1rem] leading-tight mb-6"
                    style={{
                      fontFamily: "var(--std-font-title, 'Pinyon Script', 'Alex Brush', cursive)",
                      color: "#FAF6F0",
                    }}
                  >
                    {despedida}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  className="mb-8 inline-flex items-center gap-2 px-6 py-2 rounded-full border border-[#FAF6F0]/70 bg-black/25 text-[11.5px] uppercase tracking-[0.24em] text-[#FAF6F0] hover:bg-white/15 transition cursor-pointer"
                >
                  ↑ {volverArribaTxt}
                </button>
              </div>
            </section>
          )}

          {/* Pie de página con Branding Elegante Click & Love */}
          <footer className="w-full pt-8 pb-12 px-5 flex flex-col items-center text-center">

            <a
              href="https://clickandlove.app?utm_source=invitacion&utm_medium=footer"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-col items-center gap-1.5 px-5 py-2.5 rounded-2xl transition-all duration-300 group hover:-translate-y-0.5 hover:shadow-md"
              style={{
                backgroundColor: "#FAF6F0",
                border: "1px solid rgba(197, 160, 89, 0.45)",
                boxShadow: "0 4px 14px rgba(0, 0, 0, 0.25)",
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
