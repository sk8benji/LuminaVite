"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Calendar,
  Heart,
  MapPin,
  Send,
  Loader2,
  CalendarPlus,
  Play,
  Pause,
  ArrowUp,
} from "lucide-react";
import { generateGoogleCalendarUrl, downloadIcsFile } from "@/lib/calendar-generator";
import {
  TEXTOS_STD_DEFAULTS,
  conNombre,
  type TextoStdKey,
  type TextosStdData,
} from "@/lib/save-the-date-textos";

export interface SaveOurDateProps {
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
    fotoSobreAbiertoUrl?: string | null;
    galeriaFotosUrls: string[];
    musicaUrl?: string | null;
    musicaTitulo?: string | null;
    mostrarSobre: boolean;
    mostrarGaleria: boolean;
    mostrarContador: boolean;
    mostrarCalendario: boolean;
    mostrarPreRsvp: boolean;
    textoPreRsvp?: string | null;
    telefonoWhatsapp?: string | null;
    tituloCalendarioEs?: string | null;
    tituloCalendarioEn?: string | null;
    tituloContadorEs?: string | null;
    tituloContadorEn?: string | null;
    tituloRsvpEs?: string | null;
    tituloRsvpEn?: string | null;
    preguntaRsvpEs?: string | null;
    preguntaRsvpEn?: string | null;
    arregloFotoUrl?: string | null;
    mostrarArreglo?: boolean;
  } & TextosStdData;
  skipIntro?: boolean;
  preview?: boolean;
}

/** Convierte un valor de fondo (color hex o URL de imagen) a estilo CSS. */
function getSectionBackgroundStyle(
  bgValue: string | null | undefined,
  fallbackColor: string
): React.CSSProperties {
  const val = (bgValue || "").trim();
  if (!val) {
    return { backgroundColor: fallbackColor };
  }
  if (val.startsWith("http") || val.startsWith("/") || val.startsWith("data:")) {
    return {
      backgroundColor: fallbackColor,
      backgroundImage: `linear-gradient(rgba(45, 10, 18, 0.55), rgba(45, 10, 18, 0.55)), url('${val}')`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  }
  return { backgroundColor: val };
}

export default function SaveOurDateSaveTheDate({
  data,
  skipIntro = false,
  preview = false,
}: SaveOurDateProps) {
  const [idioma, setIdioma] = useState<"EN" | "ES">("EN");
  const [sobreAbierto, setSobreAbierto] = useState(
    skipIntro || !data.mostrarSobre
  );
  const [animandoSobre, setAnimandoSobre] = useState(false);

  const [reproduciendo, setReproduciendo] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const contenidoRef = useRef<HTMLDivElement | null>(null);
  const rsvpRef = useRef<HTMLElement | null>(null);

  const fechaObj = useMemo(() => new Date(data.fechaEvento), [data.fechaEvento]);

  const fechaCountdown = useMemo(() => {
    const raw = new Date(data.fechaEvento);
    if (raw.getTime() <= Date.now()) {
      const futura = new Date(raw);
      futura.setFullYear(new Date().getFullYear() + 1);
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

  // Formulario Pre-RSVP
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [respuesta, setRespuesta] = useState<"SI" | "TAL_VEZ" | "NO">("SI");
  const [pases, setPases] = useState(1);
  const [notas, setNotas] = useState("");
  const [enviandoRsvp, setEnviandoRsvp] = useState(false);
  const [rsvpCompletado, setRsvpCompletado] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  const nombreFestejada = data.titulo || "Anastasia & Laurence";
  const fotoHero =
    data.fotoSobreAbiertoUrl ||
    data.fotoPortadaUrl ||
    "/assets/save-the-date/coquette-pink/main.jpg";

  const txt = (key: TextoStdKey, vars = false) => {
    const raw = data[key];
    const resolved = raw ? raw : TEXTOS_STD_DEFAULTS[key];
    return vars ? conNombre(resolved, nombreFestejada) : resolved;
  };

  const tituloOpc = (key: TextoStdKey) => {
    const raw = data[key];
    return raw !== undefined && raw !== null ? raw : TEXTOS_STD_DEFAULTS[key];
  };

  // Switches adicionales ("true" por defecto)
  const mostrarHero = data.mostrarHero !== "false";
  const mostrarDespedida = data.mostrarDespedida !== "false";

  // Countdown en vivo
  useEffect(() => {
    const target = fechaCountdown.getTime();
    const calcular = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setTiempo({ dias: 0, horas: 0, minutos: 0, segundos: 0 });
        return;
      }
      setTiempo({
        dias: Math.floor(diff / (1000 * 60 * 60 * 24)),
        horas: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutos: Math.floor((diff % (1000 * 60)) / (1000 * 60)),
        segundos: Math.floor((diff % (1000 * 60)) / 1000),
      });
    };
    calcular();
    const interval = setInterval(calcular, 1000);
    return () => clearInterval(interval);
  }, [fechaCountdown]);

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

    setTimeout(() => {
      setSobreAbierto(true);
      setAnimandoSobre(false);
    }, 380);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToRsvp = () => {
    if (rsvpRef.current) {
      rsvpRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleEnviarPreRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    if (preview) {
      setRsvpCompletado(true);
      return;
    }

    setEnviandoRsvp(true);
    setRsvpError(null);
    try {
      const res = await fetch(`/api/save-the-date/${data.slug}/pre-rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre,
          telefono,
          email,
          respuesta,
          pasesTentativos: respuesta === "NO" ? 0 : pases,
          notas,
        }),
      });
      const resData = await res.json();
      if (!res.ok || resData.error) {
        throw new Error(resData.error || "No se pudo enviar la confirmación");
      }
      setRsvpCompletado(true);
    } catch (err: any) {
      setRsvpError(err.message || "Error al procesar la confirmación");
    } finally {
      setEnviandoRsvp(false);
    }
  };

  // Datos de calendario
  const anio = fechaObj.getFullYear();
  const mesIdx = fechaObj.getMonth();
  const diaEvento = fechaObj.getDate();
  const fechaCorta = `${String(diaEvento).padStart(2, "0")}.${String(
    mesIdx + 1
  ).padStart(2, "0")}.${anio}`;

  const mesesEs = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
  ];
  const mesesEn = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const nombreMes =
    idioma === "EN"
      ? mesesEn[mesIdx] || "September"
      : mesesEs[mesIdx] || "Septiembre";

  const diasSemanaHeaders =
    idioma === "EN"
      ? ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]
      : ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];

  const primerDiaSemana = new Date(anio, mesIdx, 1).getDay();
  const diasEnMes = new Date(anio, mesIdx + 1, 0).getDate();
  const matrizDias: (number | null)[] = [];
  for (let i = 0; i < primerDiaSemana; i++) matrizDias.push(null);
  for (let d = 1; d <= diasEnMes; d++) matrizDias.push(d);

  // Textos ES / EN
  const subtituloSobre =
    idioma === "EN"
      ? tituloOpc("subtituloSobreEn")
      : tituloOpc("subtituloSobreEs");
  const tituloSobre =
    idioma === "EN"
      ? tituloOpc("tituloSobreEn") || "Save Our Date"
      : tituloOpc("tituloSobreEs") || "Save Our Date";
  const abrirInvitacionTxt =
    idioma === "EN"
      ? txt("abrirInvitacionEn")
      : txt("abrirInvitacionEs");

  const joinUsTxt =
    idioma === "EN" ? tituloOpc("heroTituloEn") : tituloOpc("heroTituloEs");
  const venueSubtitulo =
    idioma === "EN"
      ? data.subtituloEn || data.subtitulo || "Villa Serafina"
      : data.subtitulo || "Villa Serafina";
  const fechaTexto =
    idioma === "EN"
      ? data.fechaTextoPersonalizadaEn ||
        data.fechaTextoPersonalizada ||
        "Saturday, Sep 20, 2029 · at Five in the Afternoon"
      : data.fechaTextoPersonalizada ||
        "Sábado 20 de Septiembre, 2029 · 5:00 PM";

  const tituloGaleria =
    idioma === "EN"
      ? tituloOpc("galeriaTituloEn")
      : tituloOpc("galeriaTituloEs");
  const pistaGaleria =
    idioma === "EN" ? txt("galeriaPistaEn") : txt("galeriaPistaEs");

  const tituloCalendario =
    idioma === "EN"
      ? data.tituloCalendarioEn || "SAVE THE DATE"
      : data.tituloCalendarioEs || "RESERVA LA FECHA";

  const tituloContador =
    idioma === "EN"
      ? data.tituloContadorEn || "We hope to see you there"
      : data.tituloContadorEs || "Esperamos verte ahí";

  const invitacionFormalTxt =
    idioma === "EN"
      ? txt("invitacionFormalEn")
      : txt("invitacionFormalEs");
  const compartirDireccionTxt =
    idioma === "EN"
      ? txt("compartirDireccionEn")
      : txt("compartirDireccionEs");

  const tituloRsvp =
    idioma === "EN"
      ? data.tituloRsvpEn || "Early RSVP"
      : data.tituloRsvpEs || "Confirmación Anticipada";
  const preguntaRsvp =
    idioma === "EN"
      ? data.preguntaRsvpEn || "Will You Join Us?"
      : data.preguntaRsvpEs || data.textoPreRsvp || "¿Podrás Acompañarnos?";
  const mensajeRsvp =
    idioma === "EN"
      ? txt("mensajeEn")
      : data.mensaje ||
        data.textoPreRsvp ||
        "Ayúdanos confirmando tu asistencia tentativa para apartar tu lugar con anticipación.";

  const despedidaLabel =
    idioma === "EN"
      ? tituloOpc("despedidaLabelEn")
      : tituloOpc("despedidaLabelEs");
  const despedidaTexto =
    idioma === "EN"
      ? data.despedidaEn || nombreFestejada
      : data.despedidaEs || nombreFestejada;
  const volverArribaTxt =
    idioma === "EN" ? txt("volverArribaEn") : txt("volverArribaEs");

  const galeriaLista = (data.galeriaFotosUrls || []).filter(Boolean);
  const bgSobreVal = data.bgSobre || data.colorSobre || "#4A1420";
  const isBgDespedidaImg =
    (data.bgDespedida || "").startsWith("http") ||
    (data.bgDespedida || "").startsWith("/");
  const despedidaFoto = isBgDespedidaImg
    ? (data.bgDespedida as string)
    : galeriaLista[0] || fotoHero;

  return (
    <div
      className="min-h-screen text-[#FAF6F0] antialiased relative overflow-x-clip selection:bg-[#C5A059] selection:text-[#1A090D]"
      style={{
        backgroundColor: "#43131E",
        fontFamily: "'Cormorant Garamond', Georgia, serif",
      }}
    >
      {/* Fuentes locales de Save Our Date */}
      <style jsx global>{`
        @font-face {
          font-family: "SaveOurDateScript";
          src: url("/assets/save-the-date/save-our-date/5014ba6c1c770418660565019bd9f97c.woff")
            format("woff");
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }
        @font-face {
          font-family: "SaveOurDateSerif";
          src: url("/assets/save-the-date/save-our-date/238919b47920553d7b287ec007d67e76.woff")
            format("woff");
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }
      `}</style>

      {/* Selector Flotante de Idioma (EN | ES) */}
      <aside
        aria-label="Selector de idioma"
        className="fixed top-3.5 right-3.5 sm:top-5 sm:right-5 z-50 flex items-center bg-[#2A0A12]/80 backdrop-blur-md border border-[#C5A059]/45 rounded-full p-0.5 shadow-lg"
      >
        <button
          type="button"
          onClick={() => setIdioma("EN")}
          className={`px-3 py-1 rounded-full text-[11px] font-bold tracking-wider transition-all cursor-pointer ${
            idioma === "EN"
              ? "bg-[#C5A059] text-[#1A090D]"
              : "text-[#FAF6F0]/80 hover:text-white"
          }`}
        >
          EN
        </button>
        <button
          type="button"
          onClick={() => setIdioma("ES")}
          className={`px-3 py-1 rounded-full text-[11px] font-bold tracking-wider transition-all cursor-pointer ${
            idioma === "ES"
              ? "bg-[#C5A059] text-[#1A090D]"
              : "text-[#FAF6F0]/80 hover:text-white"
          }`}
        >
          ES
        </button>
      </aside>

      {/* Botón flotante de música cuando está abierto */}
      {sobreAbierto && data.musicaUrl && (
        <button
          type="button"
          onClick={toggleMusica}
          className="fixed top-3.5 left-3.5 sm:top-5 sm:left-5 z-50 w-9 h-9 rounded-full bg-[#2A0A12]/80 backdrop-blur-md border border-[#C5A059]/45 text-[#FAF6F0] flex items-center justify-center shadow-lg hover:scale-105 transition cursor-pointer"
          aria-label={reproduciendo ? "Pausar música" : "Reproducir música"}
        >
          {reproduciendo ? (
            <Pause className="w-4 h-4 text-[#C5A059]" />
          ) : (
            <Play className="w-4 h-4 text-[#C5A059] ml-0.5" />
          )}
        </button>
      )}

      {data.musicaUrl && (
        <audio ref={audioRef} src={data.musicaUrl} preload="auto" loop />
      )}

      {/* ============================================================== */}
      {/* SOBRE INICIAL (Textura borgoña + solapa festoneada + lacre)    */}
      {/* ============================================================== */}
      {!sobreAbierto && data.mostrarSobre && (
        <section
          onClick={abrirSobre}
          className={`relative min-h-[100dvh] w-full flex flex-col items-center justify-between py-14 px-6 cursor-pointer overflow-hidden transition-all duration-700 ${
            animandoSobre ? "scale-105 opacity-0" : "opacity-100"
          }`}
          style={getSectionBackgroundStyle(bgSobreVal, "#4A1420")}
        >
          {/* Textura del sobre borgoña con hojas en relieve */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/save-the-date/save-our-date/26413083f92b9d5d85f5b40697d62401.png"
            alt="Sobre Save Our Date"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none opacity-95"
          />

          <div className="relative z-10 w-full max-w-lg flex flex-col items-center text-center mt-14 sm:mt-20 space-y-5">
            {subtituloSobre && (
              <p className="text-sm sm:text-base uppercase tracking-[0.24em] text-[#FAF6F0]/95 font-normal">
                {subtituloSobre}
              </p>
            )}
            <h1
              className="text-[3.6rem] sm:text-[4.6rem] text-[#FAF6F0] font-normal leading-none whitespace-nowrap drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
              style={{
                fontFamily:
                  "'SaveOurDateScript', 'Pinyon Script', 'Great Vibes', cursive",
              }}
            >
              {tituloSobre}
            </h1>
          </div>

          {/* Sello de lacre dorado con corazón (sin blink, tamaño protagonista) */}
          <div className="relative z-20 flex flex-col items-center justify-center my-auto">
            <div className="relative group -my-24 sm:-my-28">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/save-the-date/save-our-date/1bc41372f77947b59a88e5baa2fef65d.png"
                alt="Abrir invitación"
                className="w-[260px] sm:w-[300px] h-auto object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)] transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          </div>

          <div className="relative z-10 pb-8 sm:pb-10 text-center">
            <span className="text-xs sm:text-sm uppercase tracking-[0.26em] text-[#FAF6F0]/95 font-normal">
              {abrirInvitacionTxt}
            </span>
          </div>
        </section>
      )}

      {/* ============================================================== */}
      {/* CONTENIDO REVELADO AL ABRIR EL SOBRE                           */}
      {/* ============================================================== */}
      {sobreAbierto && (
        <div ref={contenidoRef} className="w-full animate-in fade-in duration-700">
          {/* ========================================================== */}
          {/* SECCIÓN 1: PRINCIPAL (HERO FOTO + NOMBRES + LUGAR/FECHA)   */}
          {/* ========================================================== */}
          {mostrarHero && (
            <section
              className="relative w-full overflow-hidden"
              style={getSectionBackgroundStyle(data.bgHero, "#43131E")}
            >
              {/* Foto principal superior full-bleed (limpia, sin texto encima) */}
              <div className="relative w-full h-[64svh] sm:h-[68svh] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={fotoHero}
                  alt={nombreFestejada}
                  className="w-full h-full object-cover object-[center_15%]"
                />
                {/* Viñeta suave inferior hacia el tono borgoña */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(to bottom, rgba(20,5,9,0.15) 0%, rgba(20,5,9,0.08) 50%, rgba(67,19,30,0.85) 88%, #43131E 100%)",
                  }}
                />
              </div>

              {/* Bloque inferior: "JOIN US TO CELEBRATE" + Nombre en script */}
              <div className="w-full max-w-md mx-auto px-6 pt-4 pb-10 text-center space-y-2">
                {joinUsTxt && (
                  <p className="text-[11px] sm:text-xs uppercase tracking-[0.28em] text-[#FAF6F0]/90 font-medium">
                    {joinUsTxt}
                  </p>
                )}
                <h1
                  className="text-5xl sm:text-6xl text-[#FAF6F0] font-normal leading-tight"
                  style={{
                    fontFamily:
                      "'SaveOurDateScript', 'Pinyon Script', 'Great Vibes', cursive",
                  }}
                >
                  {nombreFestejada}
                </h1>
              </div>
            </section>
          )}

          {/* ========================================================== */}
          {/* SECCIÓN 2: GALERÍA DE FOTOS                                */}
          {/* ========================================================== */}
          {data.mostrarGaleria && galeriaLista.length > 0 && (
            <section
              className="w-full py-12 px-4 border-t border-[#C5A059]/20"
              style={getSectionBackgroundStyle(data.bgGaleria, "#43131E")}
            >
              <div className="max-w-3xl mx-auto text-center mb-7">
                {tituloGaleria && (
                  <h2
                    className="text-4xl sm:text-5xl text-[#FAF6F0] font-normal"
                    style={{
                      fontFamily:
                        "'SaveOurDateScript', 'Pinyon Script', 'Great Vibes', cursive",
                    }}
                  >
                    {tituloGaleria}
                  </h2>
                )}
                {galeriaLista.length > 2 && (
                  <p className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] mt-2">
                    {pistaGaleria}
                  </p>
                )}
              </div>

              <div className="max-w-3xl mx-auto flex gap-3.5 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-2">
                {galeriaLista.map((src, idx) => (
                  <div
                    key={`${idx}-${src}`}
                    className={`relative aspect-[3/4] w-[44vw] max-w-[190px] shrink-0 snap-start overflow-hidden border border-[#C5A059]/60 shadow-xl ${
                      galeriaLista.length === 1 ? "mx-auto" : ""
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`${nombreFestejada} - ${idx + 1}`}
                      className="w-full h-full object-cover object-top"
                      draggable={false}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ========================================================== */}
          {/* SECCIÓN 3: CALENDARIO                                      */}
          {/* ========================================================== */}
          {data.mostrarCalendario && (
            <section
              className="w-full py-12 px-5 border-t border-[#C5A059]/20 flex flex-col items-center"
              style={getSectionBackgroundStyle(data.bgCalendario, "#43131E")}
            >
              <h2 className="text-xs uppercase tracking-[0.3em] text-[#C5A059] font-semibold mb-5">
                {tituloCalendario}
              </h2>

              <div className="w-full max-w-[330px] rounded-2xl bg-[#FAF6F0] text-[#2A0A12] border border-[#C5A059] shadow-2xl p-6 text-center">
                <span
                  className="text-4xl block leading-none"
                  style={{
                    fontFamily:
                      "'SaveOurDateScript', 'Pinyon Script', 'Great Vibes', cursive",
                  }}
                >
                  {nombreMes}
                </span>
                <span className="text-xs uppercase tracking-[0.28em] text-[#8E5D3B] font-semibold block mt-1 mb-4">
                  {anio}
                </span>

                <div className="grid grid-cols-7 gap-1 text-[9px] font-bold tracking-wider text-[#7A545E] mb-2">
                  {diasSemanaHeaders.map((h) => (
                    <span key={h}>{h}</span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1 text-xs">
                  {matrizDias.map((dia, idx) =>
                    dia === null ? (
                      <div key={`e-${idx}`} className="h-8" />
                    ) : (
                      <div
                        key={`d-${dia}`}
                        className={`h-8 flex items-center justify-center relative ${
                          dia === diaEvento
                            ? "font-bold text-[#6E1226]"
                            : "text-[#3A2228]"
                        }`}
                      >
                        {dia === diaEvento && (
                          <Heart className="w-7 h-7 absolute text-[#8B1E36] fill-[#8B1E36]/15 pointer-events-none" />
                        )}
                        <span className="relative z-10">{dia}</span>
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="w-full max-w-[330px] mt-5 flex flex-col items-center gap-3">
                {data.ciudad && (
                  <div className="inline-flex items-center gap-1.5 text-xs text-[#FAF6F0]/90">
                    <MapPin className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>{data.ciudad}</span>
                  </div>
                )}
                <div className="flex gap-2 w-full">
                  <a
                    href={generateGoogleCalendarUrl({
                      titulo: `Save Our Date · ${nombreFestejada}`,
                      descripcion: txt(
                        idioma === "EN"
                          ? "descripcionCalendarioEn"
                          : "descripcionCalendarioEs",
                        true
                      ),
                      fechaInicio: fechaObj,
                      ciudad: data.ciudad || "",
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full border border-[#C5A059] text-[11px] text-[#FAF6F0] hover:bg-white/10 transition"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Google Calendar</span>
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      downloadIcsFile({
                        titulo: `Save Our Date · ${nombreFestejada}`,
                        descripcion: txt(
                          idioma === "EN"
                            ? "descripcionCalendarioEn"
                            : "descripcionCalendarioEs",
                          true
                        ),
                        fechaInicio: fechaObj,
                        ciudad: data.ciudad || "",
                      })
                    }
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full border border-[#C5A059] text-[11px] text-[#FAF6F0] hover:bg-white/10 transition cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Apple / Outlook</span>
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ========================================================== */}
          {/* SECCIÓN 5: ARREGLO (FOTO DIVISORA)                         */}
          {/* ========================================================== */}
          {data.mostrarArreglo !== false && data.arregloFotoUrl && (
            <section
              className="w-full py-10 px-6 flex justify-center border-t border-[#C5A059]/20"
              style={getSectionBackgroundStyle(data.bgArreglo, "#43131E")}
            >
              <div className="w-full max-w-[340px] rounded-2xl overflow-hidden border border-[#C5A059]/60 shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.arregloFotoUrl}
                  alt="Arreglo floral"
                  className="w-full aspect-[4/5] object-cover"
                />
              </div>
            </section>
          )}

          {/* ========================================================== */}
          {/* SECCIÓN 6: COUNTDOWN                                       */}
          {/* ========================================================== */}
          {data.mostrarContador && (
            <section
              className="w-full py-12 px-5 text-center border-t border-[#C5A059]/20"
              style={getSectionBackgroundStyle(data.bgContador, "#43131E")}
            >
              <div className="max-w-md mx-auto space-y-5">
                <h2
                  className="text-4xl sm:text-5xl text-[#FAF6F0] font-normal"
                  style={{
                    fontFamily:
                      "'SaveOurDateScript', 'Pinyon Script', 'Great Vibes', cursive",
                  }}
                >
                  {tituloContador}
                </h2>

                <div className="flex items-start justify-center gap-3 sm:gap-5 pt-1">
                  {[
                    {
                      val: String(tiempo.dias),
                      label: idioma === "EN" ? txt("etiquetaDiasEn") : txt("etiquetaDiasEs"),
                    },
                    {
                      val: String(tiempo.horas).padStart(2, "0"),
                      label: idioma === "EN" ? txt("etiquetaHorasEn") : txt("etiquetaHorasEs"),
                    },
                    {
                      val: String(tiempo.minutos).padStart(2, "0"),
                      label: idioma === "EN" ? txt("etiquetaMinEn") : txt("etiquetaMinEs"),
                    },
                    {
                      val: String(tiempo.segundos).padStart(2, "0"),
                      label: idioma === "EN" ? txt("etiquetaSegEn") : txt("etiquetaSegEs"),
                    },
                  ].map((item, idx) => (
                    <React.Fragment key={item.label}>
                      {idx > 0 && (
                        <span className="text-2xl sm:text-3xl text-[#FAF6F0]/75 leading-none pt-1">
                          :
                        </span>
                      )}
                      <div className="flex flex-col items-center">
                        <span className="text-3xl sm:text-4xl font-normal text-[#FAF6F0] tabular-nums leading-none">
                          {item.val}
                        </span>
                        <span className="text-[9px] uppercase tracking-[0.22em] text-[#FAF6F0]/80 mt-2">
                          {item.label}
                        </span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>

                {data.mostrarPreRsvp && (
                  <div className="pt-4 space-y-3">
                    <p className="text-[11px] uppercase tracking-[0.24em] text-[#FAF6F0]/90 font-medium">
                      {invitacionFormalTxt}
                    </p>
                    <button
                      type="button"
                      onClick={scrollToRsvp}
                      className="inline-flex items-center justify-center px-7 py-2.5 border border-[#FAF6F0]/70 rounded-full text-[10px] uppercase tracking-[0.24em] text-[#FAF6F0] hover:bg-white/10 transition cursor-pointer"
                    >
                      {compartirDireccionTxt}
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ========================================================== */}
          {/* PRE-RSVP (OPCIONAL CON SWITCH)                             */}
          {/* ========================================================== */}
          {data.mostrarPreRsvp && (
            <section
              ref={rsvpRef}
              className="w-full py-12 px-5 flex justify-center border-t border-[#C5A059]/20"
              style={getSectionBackgroundStyle(data.bgPreRsvp, "#43131E")}
            >
              <div className="w-full max-w-[360px] rounded-2xl bg-[#FAF6F0] text-[#2A0A12] border border-[#C5A059] shadow-2xl p-6 space-y-4">
                <div className="text-center space-y-1">
                  <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#8E5D3B] block">
                    {tituloRsvp}
                  </span>
                  <h3
                    className="text-4xl text-[#2A0A12] leading-tight"
                    style={{
                      fontFamily:
                        "'SaveOurDateScript', 'Pinyon Script', 'Great Vibes', cursive",
                    }}
                  >
                    {preguntaRsvp}
                  </h3>
                  <p className="text-xs text-[#5A4648] leading-relaxed">
                    {mensajeRsvp}
                  </p>
                </div>

                {rsvpCompletado ? (
                  <div className="py-4 text-center space-y-2">
                    <Heart className="w-6 h-6 mx-auto text-[#8B1E36]" />
                    <h4 className="font-serif text-lg font-bold text-[#2A0A12]">
                      {idioma === "EN"
                        ? txt("graciasTituloEn")
                        : txt("graciasTituloEs")}
                    </h4>
                    <p className="text-xs text-[#5A4648]">
                      {idioma === "EN"
                        ? txt("graciasTextoEn")
                        : txt("graciasTextoEs")}
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleEnviarPreRsvp} className="space-y-3">
                    {rsvpError && (
                      <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                        {rsvpError}
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          ["SI", idioma === "EN" ? txt("opcionSiEn") : txt("opcionSiEs")],
                          ["TAL_VEZ", idioma === "EN" ? txt("opcionTalVezEn") : txt("opcionTalVezEs")],
                          ["NO", idioma === "EN" ? txt("opcionNoEn") : txt("opcionNoEs")],
                        ] as const
                      ).map(([val, label]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setRespuesta(val)}
                          className={`py-2 px-1.5 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                            respuesta === val
                              ? "bg-[#6E1226] text-white border-[#6E1226]"
                              : "bg-white text-[#2A0A12] border-[#D9C7A7]"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#2A0A12] mb-1">
                        {idioma === "EN" ? txt("etiquetaNombreEn") : txt("etiquetaNombreEs")}
                      </label>
                      <input
                        type="text"
                        required
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder={
                          idioma === "EN"
                            ? txt("placeholderNombreEn")
                            : txt("placeholderNombreEs")
                        }
                        className="w-full px-3 py-2 rounded-xl border border-[#D9C7A7] text-xs bg-white text-[#2A0A12] focus:border-[#C5A059] focus:outline-none"
                      />
                    </div>

                    <div className={`grid ${respuesta === "NO" ? "grid-cols-1" : "grid-cols-2"} gap-2`}>
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#2A0A12] mb-1">
                          {idioma === "EN" ? txt("etiquetaTelefonoEn") : txt("etiquetaTelefonoEs")}
                        </label>
                        <input
                          type="tel"
                          value={telefono}
                          onChange={(e) => setTelefono(e.target.value)}
                          placeholder="+1 (555) 000-0000"
                          className="w-full px-3 py-2 rounded-xl border border-[#D9C7A7] text-xs bg-white text-[#2A0A12] focus:border-[#C5A059] focus:outline-none"
                        />
                      </div>
                      {respuesta !== "NO" && (
                        <div>
                          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#2A0A12] mb-1">
                            {idioma === "EN" ? txt("etiquetaPasesEn") : txt("etiquetaPasesEs")}
                          </label>
                          <select
                            value={pases}
                            onChange={(e) => setPases(Number(e.target.value))}
                            className="w-full px-3 py-2 rounded-xl border border-[#D9C7A7] text-xs bg-white text-[#2A0A12] focus:border-[#C5A059] focus:outline-none"
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                              <option key={num} value={num}>
                                {num}{" "}
                                {idioma === "EN"
                                  ? num === 1
                                    ? txt("paseSingularEn")
                                    : txt("pasePluralEn")
                                  : num === 1
                                  ? txt("paseSingularEs")
                                  : txt("pasePluralEs")}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#2A0A12] mb-1">
                        {idioma === "EN"
                          ? txt("etiquetaNotaEn", true)
                          : txt("etiquetaNotaEs", true)}
                      </label>
                      <textarea
                        rows={2}
                        value={notas}
                        onChange={(e) => setNotas(e.target.value)}
                        placeholder={
                          idioma === "EN"
                            ? txt("placeholderNotaEn")
                            : txt("placeholderNotaEs")
                        }
                        className="w-full px-3 py-2 rounded-xl border border-[#D9C7A7] text-xs bg-white text-[#2A0A12] focus:border-[#C5A059] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={enviandoRsvp}
                      className="w-full py-3 rounded-xl bg-[#6E1226] text-[#FAF6F0] font-semibold text-xs uppercase tracking-[0.2em] hover:bg-[#530C1C] transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {enviandoRsvp ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>
                            {idioma === "EN" ? txt("botonEnviandoEn") : txt("botonEnviandoEs")}
                          </span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>
                            {idioma === "EN" ? txt("botonEnviarEn") : txt("botonEnviarEs")}
                          </span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </section>
          )}

          {/* ========================================================== */}
          {/* SECCIÓN 7: DESPEDIDA (FOTO B&N + WITH LOVE + GO BACK)      */}
          {/* ========================================================== */}
          {mostrarDespedida && (
            <section
              className="relative w-full min-h-[65svh] flex flex-col items-center justify-center text-center px-6 py-16 overflow-hidden border-t border-[#C5A059]/20"
              style={
                !isBgDespedidaImg && data.bgDespedida
                  ? { backgroundColor: data.bgDespedida }
                  : { backgroundColor: "#24161A" }
              }
            >
              {/* Foto de despedida (B&W editorial como en la referencia) */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={despedidaFoto}
                alt={nombreFestejada}
                className="absolute inset-0 w-full h-full object-cover object-center grayscale opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/50 pointer-events-none" />

              <div className="relative z-10 max-w-md mx-auto flex flex-col items-center space-y-4">
                {despedidaLabel && (
                  <p className="text-xs uppercase tracking-[0.3em] text-[#FAF6F0]/90 font-medium">
                    {despedidaLabel}
                  </p>
                )}
                {despedidaTexto && (
                  <h2
                    className="text-5xl sm:text-6xl text-[#FAF6F0] font-normal leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]"
                    style={{
                      fontFamily:
                        "'SaveOurDateScript', 'Pinyon Script', 'Great Vibes', cursive",
                    }}
                  >
                    {despedidaTexto}
                  </h2>
                )}
                <button
                  type="button"
                  onClick={scrollToTop}
                  className="mt-4 inline-flex items-center gap-2 px-7 py-2.5 rounded-full border border-[#FAF6F0]/75 bg-black/25 backdrop-blur-xs text-[10px] uppercase tracking-[0.26em] text-[#FAF6F0] hover:bg-white/15 transition cursor-pointer"
                >
                  <ArrowUp className="w-3 h-3" />
                  <span>{volverArribaTxt}</span>
                </button>
              </div>
            </section>
          )}

          {/* Pie de página compartido Click & Love */}
          <footer className="w-full py-10 px-5 flex flex-col items-center text-center bg-[#2B0B13]">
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
              aria-label={
                idioma === "EN"
                  ? "Craft digital invitation at Click and Love"
                  : "Crear invitación digital en Click and Love"
              }
            >
              <span
                className="text-[0.68rem] tracking-wider uppercase font-medium"
                style={{ color: "#8a735c" }}
              >
                {idioma === "EN"
                  ? "Digital invitation crafted by"
                  : "Invitación digital creada por"}
              </span>
              <img
                src="/assets/logo-lockup.png"
                alt="Click and Love - Interactive Website Invitations"
                className="w-[140px] max-w-[145px] h-auto object-contain opacity-90 group-hover:opacity-100 transition-opacity duration-300"
              />
            </a>
          </footer>
        </div>
      )}
    </div>
  );
}
