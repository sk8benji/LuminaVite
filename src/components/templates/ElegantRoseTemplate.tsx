"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  MapPin,
  Send,
  Check,
  Play,
  Pause,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { getTemplate } from "@/lib/templates";
import { getMapDirectionsUrl } from "@/lib/maps";
import { ELEGANT_ROSE_ASSETS, ELEGANT_ROSE_HITOS_DEFAULTS } from "@/lib/templates/elegantRoseAssets";
import EnvelopeIntro from "../invitation/EnvelopeIntro";
import { InvitationData } from "../invitation/InvitationMobileView";
import DynamicRsvpForm from "../invitation/DynamicRsvpForm";
import { sanitizeUrl } from "@/lib/url-safety";
import { sanitizeRichText } from "@/lib/sanitize-html";
import { isSectionEnabledInEvent, type SeccionId } from "@/config/templateSections";
import { formatFechaLimiteRsvp, fraseFechaLimiteRsvp } from "@/lib/fecha-limite";
import { rsvpPropsDesdeInvitacion } from "@/lib/rsvp-textos";

function WavyColumn({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative w-full max-w-[340px] mx-auto py-8 px-4 flex flex-col items-center text-center select-none ${className}`}
    >
      {/* Silueta negra original al 30% de transparencia (como pide el usuario) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={ELEGANT_ROSE_ASSETS.frostedBlurStrip}
        onError={(e) => {
          (e.target as HTMLImageElement).src = ELEGANT_ROSE_ASSETS.s3.frostedBlurStrip;
        }}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-fill opacity-30 pointer-events-none select-none"
      />
      {/* Contenido en primer plano */}
      <div className="relative z-10 w-full flex flex-col items-center">
        {children}
      </div>
    </div>
  );
}

export default function ElegantRoseTemplate({
  data,
  skipIntro = false,
}: {
  data: InvitationData;
  skipIntro?: boolean;
}) {
  const [lang, setLang] = useState<"en" | "es">(data.idiomaDefault === "en" ? "en" : "es");
  const template = getTemplate("ELEGANT_ROSE");
  const isEn = lang === "en";

  // Hallazgo 10: respetar configPlantilla.secciones igual que Quince Rosado
  // (sección ausente en la config = visible)
  const isSectionActive = (sectionId: SeccionId) =>
    isSectionEnabledInEvent(sectionId, data.configPlantilla, {
      mostrarFrasePersonalizada: data.mostrarFrasePersonalizada,
      mostrarFechaPlacaHora: data.mostrarFechaPlacaHora,
      mostrarDressCode: data.mostrarDressCode,
      mostrarMesaRegalos: data.mostrarMesaRegalos,
      permitirConfirmacionTelefono: data.permitirConfirmacionTelefono,
    });

  useEffect(() => {
    if (data.idiomaDefault === "en") setLang("en");
    else if (data.idiomaDefault === "es") setLang("es");
  }, [data.idiomaDefault]);

  const handleEnvelopeOpen = (selectedLang?: "es" | "en") => {
    if (selectedLang) {
      setLang(selectedLang);
    }
  };

  // Reproductor de audio embebido sincronizado
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const handleAudioEvent = () => {
      if (audioRef.current) {
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    };
    window.addEventListener("luminavite:play-audio", handleAudioEvent);
    return () => window.removeEventListener("luminavite:play-audio", handleAudioEvent);
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  // Botones Skip del reproductor: atrás reinicia, adelante avanza 10 s.
  // Sin metadatos cargados (readyState 0) asignar currentTime lanza
  // InvalidStateError en Chrome: se ignora hasta que el audio cargue.
  const skipBack = () => {
    const a = audioRef.current;
    if (!a || a.readyState === 0) return;
    try { a.currentTime = 0; } catch { /* aún sin metadatos */ }
  };
  const skipForward = () => {
    const a = audioRef.current;
    if (!a || a.readyState === 0) return;
    try {
      const dur = Number.isFinite(a.duration) ? a.duration : Infinity;
      a.currentTime = Math.min(a.currentTime + 10, dur);
    } catch { /* aún sin metadatos */ }
  };

  // Cuenta regresiva calculada en tiempo real
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const calculateTime = () => {
      const target = data.fechaEvento
        ? new Date(data.fechaEvento).getTime()
        : new Date("2026-07-18T16:00:00").getTime();
      const now = new Date().getTime();
      const diff = Math.max(0, target - now);

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / 1000 / 60) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [data.fechaEvento]);

  // Formulario RSVP interactivo con WhatsApp
  const [rsvpNombre, setRsvpNombre] = useState("");
  const [rsvpTelefono, setRsvpTelefono] = useState("");
  const [rsvpPases, setRsvpPases] = useState("2");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpNombre.trim()) return;

    const phone = (data.telefonoWhatsappRsvp || "").replace(/[^0-9]/g, "");
    let text = `${isEn ? "Hello! RSVP Confirmation for" : "¡Hola! Confirmación de asistencia para"} ${data.titulo}:\n\n`;
    text += `👤 ${isEn ? "Name" : "Nombre"}: ${rsvpNombre.trim()}\n`;
    if (rsvpTelefono.trim()) {
      text += `📱 ${isEn ? "Phone" : "Teléfono"}: ${rsvpTelefono.trim()}\n`;
    }
    text += `🎟️ ${isEn ? "Confirmed Passes" : "Pases Confirmados"}: ${rsvpPases}\n`;

    setRsvpSubmitted(true);

    if (phone) {
      const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
      window.open(waUrl, "_blank");
    }
  };

  const heroPhotoUrl = data.fotoPortadaUrl || ELEGANT_ROSE_ASSETS.heroPhoto;

  // "Growing Up": hitos editables desde el admin (Sección 15: Historia).
  // - hitosVida undefined (nunca tocado) = los 5 por defecto del template.
  // - hitosVida [] explícito = sección oculta (no se restauran los defaults).
  // - Un hito guardado en blanco (sin foto, fecha, título ni texto) se
  //   SALTA: ya no se rellena con el hito default por índice. Un hito con
  //   algún dato usa solo sus datos (foto vacía = foto de portada).
  const hitosGuardados = ((data.configPlantilla as any)?.hitosVida as
    | Array<{
        anio: string;
        titulo: string;
        tituloEn?: string;
        texto: string;
        textoEn?: string;
        fotoUrl?: string;
      }>
    | undefined);
  const hitos =
    hitosGuardados === undefined
      ? ELEGANT_ROSE_HITOS_DEFAULTS.map((d) => ({
          foto: d.foto || heroPhotoUrl,
          fecha: d.fecha,
          titulo: isEn ? d.tituloEn : d.tituloEs,
          texto: isEn ? d.textoEn : d.textoEs,
        }))
      : hitosGuardados
          .filter((c) =>
            [c.fotoUrl, c.anio, c.titulo, c.tituloEn, c.texto, c.textoEn].some(
              (v) => (v || "").trim() !== ""
            )
          )
          .map((c) => ({
            foto: c.fotoUrl || heroPhotoUrl,
            fecha: c.anio || "",
            titulo: isEn ? c.tituloEn || c.titulo || "" : c.titulo || "",
            texto: isEn ? c.textoEn || c.texto || "" : c.texto || "",
          }));

  // Foto de fondo del sobre cerrado (editable en Portada). Vacío = foto principal.
  const fotoFondoSobre = (data.configPlantilla as any)?.fotoFondoSobre as
    | string
    | undefined;

  // Bloque ACCOMMODATION (Details). Sin texto no se muestra: antes era un
  // texto fijo que afirmaba un bloque de habitaciones reservado.
  const accommodationTexto = isEn
    ? ((data.configPlantilla as any)?.accommodationTextoEn ??
      (data.configPlantilla as any)?.accommodationTexto ??
      "")
    : ((data.configPlantilla as any)?.accommodationTexto ??
      (data.configPlantilla as any)?.accommodationTextoEn ??
      "");

  // Hospedaje con formato: el texto puede llevar HTML (negrita, <br>, <p>,
  // alineación) desde la barra de formato de la Sec. 18; se limpia antes de
  // mostrarlo. Si es texto plano, los saltos de línea se convierten en <br>.
  const accommodationHtml = sanitizeRichText(
    accommodationTexto.includes("<")
      ? accommodationTexto
      : accommodationTexto.replace(/\n/g, "<br>")
  );

  // Frase de cierre de "Growing Up" (editable en Historia). "" explícito = oculta.
  const cierreGrowingUp =
    isEn
      ? ((data.configPlantilla as any)?.growingUpCierreEn ??
        "Celebrating Fifteen Amazing Years — The Best Is Yet to Come.")
      : ((data.configPlantilla as any)?.growingUpCierre ??
        "Celebrando Quince Años Inolvidables — Lo Mejor Está Por Venir.");

  // Bloque REGALOS (Details). Título editable en Sección 8 (configPlantilla);
  // sin tocar = "REGALOS" / "GIFTS", "" explícito = oculta el título.
  // El párrafo es el "Mensaje del Cofre" del editor (regalosMensaje*): antes
  // era un texto fijo en inglés que ningún campo podía cambiar.
  const regalosTitulo = isEn
    ? ((data.configPlantilla as any)?.regalosTituloEn ??
      (data.configPlantilla as any)?.regalosTitulo ??
      "GIFTS")
    : ((data.configPlantilla as any)?.regalosTitulo ??
      (data.configPlantilla as any)?.regalosTituloEn ??
      "REGALOS");
  const regalosMensajeTexto = isEn
    ? (data.regalosMensajeEn ??
      "Your presence is the greatest gift we could ask for. If you'd like to celebrate with a gift, we invite you to browse our wishlist below.")
    : (data.regalosMensaje ??
      "Tu presencia es nuestro mayor regalo. Disponemos de un cofre en la recepción.");

  // Bloque DRESS CODE (Details). Título, nota y línea de colores reservados
  // editables en Sección 7; antes eran textos fijos que ningún campo podía
  // cambiar (por eso el título y la nota del editor "no hacían nada").
  // "" explícito en un campo = ese renglón no aparece.
  const dressCodeTituloTexto = isEn
    ? (data.dressCodeTituloEn ?? "Formal & Elegant Attire")
    : (data.dressCodeTitulo ?? "Rigurosa Etiqueta & Elegante");
  const dressCodeNotaTexto = isEn
    ? (data.dressCodeNotaEn ?? "Blush pink tones reserved exclusively for the quinceañera")
    : (data.dressCodeNota ?? "Tono rosa pastel reservado para la quinceañera");
  // Línea debajo de la nota: mismo origen que el input del editor
  // (configPlantilla, con respaldo a la columna dressCodeColoresReservados).
  const coloresReservadosTexto = isEn
    ? ((data.configPlantilla as any)?.coloresReservadosEn ??
      (data as any).dressCodeColoresReservados ??
      "")
    : ((data.configPlantilla as any)?.coloresReservados ??
      (data as any).dressCodeColoresReservados ?? "");

  // Subtítulo del héroe (editable en Sec. 1 "Subtítulo / Rol", ES y EN):
  // antes el héroe mostraba fijo "Quinceañera". Sin tocar = "Quinceañera";
  // "" explícito en ES = la línea no aparece; EN vacío = usa el texto en ES.
  const subtituloTexto = isEn
    ? ((data.subtituloEn || data.subtitulo) ?? "Quinceañera")
    : (data.subtitulo ?? "Quinceañera");
  // Encabezado del countdown (editable en Sec. 12): antes era UN solo campo
  // para los dos idiomas. Sin tocar = "La Cuenta Regresiva" / "The Countdown".
  const countdownEncabezadoTexto = isEn
    ? (data.countdownEncabezadoEn ?? data.countdownEncabezado ?? "The Countdown")
    : (data.countdownEncabezado ?? "La Cuenta Regresiva");

  // Dedicatoria (editable en Sección 3): mismos campos que Quince Rosado.
  const dedicatoriaMensaje = isEn
    ? data.frasePersonalizadaEn || data.frasePersonalizada || ""
    : data.frasePersonalizada || "";
  const dedicatoriaHayContenido =
    dedicatoriaMensaje !== "" ||
    !!data.fotoInfanciaUrl ||
    !!data.fotoActualUrl;

  // Títulos de sección editables ES/EN (configPlantilla, Sec. 3/7/9/11/14/15/18):
  // sin tocar = el texto que se ve hoy; "" explícito = el encabezado se oculta.
  // El default en ES es el texto actual en ES (sin inventar traducciones).
  const historiaTituloTexto = isEn
    ? ((data.configPlantilla as any)?.historiaTituloEn ?? "Growing Up")
    : ((data.configPlantilla as any)?.historiaTitulo ?? "Growing Up");
  // "Growing Up" se compone en dos líneas (script): primera palabra arriba, resto abajo.
  const historiaTituloLineas = historiaTituloTexto.trim().split(/\s+/);
  const historiaTituloLinea1 = historiaTituloLineas[0] ?? "";
  const historiaTituloLinea2 = historiaTituloLineas.slice(1).join(" ");
  const dedicatoriaTituloTexto = isEn
    ? ((data.configPlantilla as any)?.dedicatoriaTituloEn ?? "With Love")
    : ((data.configPlantilla as any)?.dedicatoriaTitulo ?? "Con Amor");
  const itinerarioTituloTexto = isEn
    ? ((data.configPlantilla as any)?.itinerarioTituloEn ?? "The Day")
    : ((data.configPlantilla as any)?.itinerarioTitulo ?? "The Day");
  const detailsTituloTexto = isEn
    ? ((data.configPlantilla as any)?.detailsTituloEn ?? "Details")
    : ((data.configPlantilla as any)?.detailsTitulo ?? "Details");
  const dressCodeEncabezadoTexto = isEn
    ? ((data.configPlantilla as any)?.dressCodeEncabezadoEn ?? "DRESS CODE")
    : ((data.configPlantilla as any)?.dressCodeEncabezado ?? "DRESS CODE");
  const accommodationTituloTexto = isEn
    ? ((data.configPlantilla as any)?.accommodationTituloEn ?? "ACCOMMODATION")
    : ((data.configPlantilla as any)?.accommodationTitulo ?? "ACCOMMODATION");
  const cortePadrinosTituloTexto = isEn
    ? ((data.configPlantilla as any)?.cortePadrinosTituloEn ?? "Padrinos")
    : ((data.configPlantilla as any)?.cortePadrinosTitulo ?? "Padrinos");
  const corteChambelanTituloTexto = isEn
    ? ((data.configPlantilla as any)?.corteChambelanTituloEn ?? "Quince Court")
    : ((data.configPlantilla as any)?.corteChambelanTitulo ?? "Quince Court");
  const despedidaTituloTexto = isEn
    ? ((data.configPlantilla as any)?.despedidaTituloEn ?? "Thank you!")
    : ((data.configPlantilla as any)?.despedidaTitulo ?? "Thank you!");
  // Destinatario del sobre ("Para: ...") y su interruptor (editables en
  // Sec. 1, ES y EN): el nombre sigue el idioma por defecto; el enlace
  // personalizado ?para= sigue ganando. Sin tocar = "Familia & Amigos" /
  // "Family & Friends"; "" = la línea no aparece.
  const paraNombre = isEn
    ? ((data.configPlantilla as any)?.paraTextoEn ?? (data.configPlantilla as any)?.paraTexto ?? "Family & Friends")
    : ((data.configPlantilla as any)?.paraTexto ?? (data.configPlantilla as any)?.paraTextoEn ?? "Familia & Amigos");
  const mostrarPara = (data.configPlantilla as any)?.mostrarPara !== false;
  // Frase de cierre de Details (editable en Sec. 18, ES y EN): la línea
  // "We can't wait to celebrate with you!". Sin tocar = el texto de hoy;
  // "" = la línea no aparece.
  const detallesCierreTexto = isEn
    ? ((data.configPlantilla as any)?.detallesCierreTextoEn ?? (data.configPlantilla as any)?.detallesCierreTexto ?? "We can’t wait to celebrate with you!")
    : ((data.configPlantilla as any)?.detallesCierreTexto ?? (data.configPlantilla as any)?.detallesCierreTextoEn ?? "¡No puedo esperar para celebrar contigo!");
  const musicaEncabezadoTexto = isEn
    ? ((data.configPlantilla as any)?.musicaEncabezadoEn ?? "Official Quince Song")
    : ((data.configPlantilla as any)?.musicaEncabezado ?? "Canción Oficial");
  // Encabezado grande del RSVP (editable en Sec. 4, ES y EN): la palabra en
  // script ("Please") y las letras doradas ("RSVP"). Sin tocar = el texto
  // de hoy; "" explícito = esa línea no aparece.
  const rsvpEncabezadoTexto = isEn
    ? ((data.configPlantilla as any)?.rsvpEncabezadoEn ?? "Please")
    : ((data.configPlantilla as any)?.rsvpEncabezado ?? "Please");
  const rsvpEncabezadoGrandeTexto = isEn
    ? ((data.configPlantilla as any)?.rsvpEncabezadoGrandeEn ?? "RSVP")
    : ((data.configPlantilla as any)?.rsvpEncabezadoGrande ?? "RSVP");
  // Textos del RSVP editables ES/EN (regla 11 dic 2026, editor Sec. 4):
  // override > campos del evento > default. Sin tocar = lo de hoy. La
  // frase de fecha límite de encima de la tarjeta usa el mismo texto
  // resuelto que la tarjeta, para que no digan cosas distintas.
  const rsvpProps = rsvpPropsDesdeInvitacion(
    data,
    fraseFechaLimiteRsvp(data, "es"),
    fraseFechaLimiteRsvp(data, "en"),
  );
  const rsvpFechaLimiteTexto = isEn
    ? rsvpProps.deadlineTextEn
    : rsvpProps.deadlineText;
  // Dedicatoria final (Sec. 19): mensaje de agradecimiento al cierre.
  // Sin texto no se muestra nada (aunque el interruptor esté prendido);
  // EN vacío = usa el texto en español, como la dedicatoria (Sec. 3).
  const dedicatoriaFinalTexto = isEn
    ? ((data.configPlantilla as any)?.dedicatoriaFinalTextoEn || (data.configPlantilla as any)?.dedicatoriaFinalTexto || "")
    : ((data.configPlantilla as any)?.dedicatoriaFinalTexto || "");

  // Texto con párrafos (Dedicatoria Sec. 3 y Dedicatoria final Sec. 19):
  // el HTML se come los Enter del editor, por eso el mensaje salía todo
  // pegado en un solo bloque. Una línea en blanco (Enter dos veces) =
  // párrafo aparte con su separación; un Enter solo = salto de línea.
  // Sin líneas en blanco se ve igual que hoy (un solo párrafo).
  const conSaltos = (texto: string) =>
    texto.split(/\r?\n/).flatMap((linea, i, arr) =>
      i < arr.length - 1 ? [linea, <br key={`br-${i}`} />] : [linea]
    );
  const renderParrafos = (texto: string, className: string) => {
    const parrafos = texto.split(/\r?\n\s*\r?\n/).map((par) => par.trim()).filter(Boolean);
    if (parrafos.length === 0) return null;
    if (parrafos.length === 1) {
      return <p className={className}>{conSaltos(parrafos[0])}</p>;
    }
    return (
      <div className="space-y-5">
        {parrafos.map((par, i) => (
          <p key={i} className={className}>{conSaltos(par)}</p>
        ))}
      </div>
    );
  };

  // Fondos de sección editables (configPlantilla, Abraham 1 dic 2026).
  // Sin tocar = el fondo de hoy; color solo = sólido en vez de la imagen;
  // imagen sola = reemplaza la imagen de hoy; ambas = imagen encima y el
  // color queda detrás como respaldo. Vaciar el campo = vuelve el default.
  const cpFondos = (data.configPlantilla as any) || {};
  const fondoSeccion = (
    imgDefault: string,
    imgCustom?: string,
    colorCustom?: string
  ): React.CSSProperties =>
    imgCustom
      ? {
          backgroundImage: `url(${imgCustom})`,
          ...(colorCustom ? { backgroundColor: colorCustom } : {}),
        }
      : colorCustom
        ? { backgroundColor: colorCustom }
        : { backgroundImage: `url(${imgDefault})` };
  // Color de fondo general de la invitación (contenedor principal).
  const fondoGeneral = cpFondos.fondoGeneral || "#1C1016";

  // Sin corte guardada no hay corte ficticia: antes un corteHonorJson
  // nulo mostraba nombres inventados (Miguel & Daniela Herrera, Emilio
  // Salazar, 9 damas, 5 chambelanes). Ahora {}: solo se muestra lo que
  // tenga dato guardado (los renglones ya se ocultan si están vacíos).
  const corteHonor = data.corteHonorJson || {};

  // Las 9 selecciones de la Sección 11 (Corte de Honor). Antes el template
  // no leía NINGUNA: mostraba a todos siempre, aunque la casilla estuviera
  // apagada. Misma regla que Quince Rosado (isRoleShown): false explícito
  // oculta; true muestra; sin tocar se muestra si hay dato guardado (así
  // las invitaciones viejas y el demo no cambian).
  const isRoleShown = (showFlag: any, val: any) => {
    if (showFlag === false) return false;
    if (showFlag === true) return true;
    if (Array.isArray(val)) return val.length > 0;
    return Boolean(val);
  };
  const toStrArr = (v: any): string[] =>
    Array.isArray(v)
      ? v
      : typeof v === "string"
        ? v.split(/[,•]+/).map((s: string) => s.trim()).filter(Boolean)
        : [];
  const quinceaneraName = corteHonor.quinceanera || data.titulo || "";
  const showQuinceanera = corteHonor.showQuinceanera !== false;
  const miniQuinceaneraName = corteHonor.miniQuinceanera || "";
  const showMiniQuinceanera =
    isRoleShown(corteHonor.showMiniQuinceanera, miniQuinceaneraName) &&
    Boolean(miniQuinceaneraName);
  const chambelanName = corteHonor.chambelan || "";
  const showChambelan =
    isRoleShown(corteHonor.showChambelan, chambelanName) &&
    Boolean(chambelanName);
  const miniChambelanName = corteHonor.miniChambelan || "";
  const showMiniChambelan =
    isRoleShown(corteHonor.showMiniChambelan, miniChambelanName) &&
    Boolean(miniChambelanName);
  const damasArr = toStrArr(corteHonor.damas);
  const showDamas =
    isRoleShown(corteHonor.showDamas, damasArr) && damasArr.length > 0;
  const damitasArr = toStrArr(corteHonor.damitasHojitas);
  const showDamitasHojitas =
    isRoleShown(corteHonor.showDamitasHojitas, damitasArr) &&
    damitasArr.length > 0;
  const chambelanesArr = toStrArr(corteHonor.chambelanes);
  const showChambelanes =
    corteHonor.showChambelanes !== false && chambelanesArr.length > 0;
  const parentsName = corteHonor.parents || "";
  // Los padres solo aparecen en la curva del hero ("MR & MRS RODRÍGUEZ" es
  // el valor por defecto): solo un false explícito oculta la curva.
  const showParents = corteHonor.showParents !== false;
  const padrinosArr = toStrArr(corteHonor.padrinos);
  const showPadrinos =
    isRoleShown(corteHonor.showPadrinos, padrinosArr) &&
    padrinosArr.length > 0;
  const agradecimientoTituloTexto = isEn
    ? (corteHonor.agradecimientoTituloEn ??
      corteHonor.agradecimientoTitulo ??
      "A special thank you")
    : (corteHonor.agradecimientoTitulo ?? "Un agradecimiento especial");
  const agradecimientoMensaje = corteHonor.mensajeGratitud || "";

  const churchMapUrl = getMapDirectionsUrl(
    data.ceremoniaMapUrl,
    `${data.ceremoniaNombre || ""} ${data.ceremoniaDireccion || ""}`.trim()
  );

  const ballroomMapUrl = getMapDirectionsUrl(
    data.recepcionMapUrl,
    `${data.recepcionNombre || ""} ${data.recepcionDireccion || ""}`.trim()
  );

  // Medallón de fecha: el interruptor de sección oculta TODO el bloque;
  // el switch "Mostrar Hora" (mostrarFechaPlacaHora) solo oculta la hora.
  // (Antes el switch apagaba todo el bloque porque isSectionActive
  // caía al fallback de la columna.)
  const medallonActivo =
    (data.configPlantilla as any)?.secciones?.medallonFecha?.enabled !== undefined
      ? Boolean((data.configPlantilla as any).secciones.medallonFecha.enabled)
      : true;
  const mostrarHoraMedallon = data.mostrarFechaPlacaHora !== false;

  // Venue del héroe: respeta mostrarCeremonia / mostrarRecepcion.
  const ceremoniaVisible = data.mostrarCeremonia !== false;
  const recepcionVisible = data.mostrarRecepcion !== false;
  const venueHeroEsRecepcion = recepcionVisible && !!data.recepcionNombre;
  const venueHeroNombre = venueHeroEsRecepcion
    ? data.recepcionNombre
    : ceremoniaVisible && data.ceremoniaNombre
      ? data.ceremoniaNombre
      : "";
  // Botón GOOGLE MAPS del héroe: el mapa del venue que se muestra.
  const heroMapUrl = venueHeroEsRecepcion ? ballroomMapUrl : churchMapUrl;

  // Plan de la Fiesta (Sección 9) dinámico: si el evento tiene itinerarioJson
  // se renderiza esa lista (hora + título ES/EN + icono por tipo); si está
  // vacío se muestran los 5 bloques fijos de siempre para no cambiar ninguna
  // invitación existente.
  const ITINERARIO_DEFAULT = [
    { hora: "4:00 PM", titulo: "MISA", tituloEn: "MASS", tipoIcono: "church" },
    { hora: "5:00 PM", titulo: "RECEPCIÓN", tituloEn: "ENTRANCE", tipoIcono: "car" },
    { hora: "6:00 PM", titulo: "VALS", tituloEn: "WALTZ", tipoIcono: "crown" },
    { hora: "7:00 PM", titulo: "CENA", tituloEn: "DINNER", tipoIcono: "wine" },
    { hora: "9:00 PM", titulo: "FIESTA", tituloEn: "PARTY", tipoIcono: "party" },
  ];
  const itinerarioItems: Array<{ hora?: string; titulo?: string; tituloEn?: string; tipoIcono?: string }> =
    Array.isArray(data.itinerarioJson) && data.itinerarioJson.length > 0
      ? data.itinerarioJson
      : ITINERARIO_DEFAULT;

  // Un hito del itinerario: hora + divisor dorado + título (+ lugar y botón
  // de mapa en Misa/Entrada). El icono y el acomodo dependen de tipoIcono.
  // Un hito del itinerario: icono | línea dorada con rombo | hora + título
  // (+ lugar y botón de mapa en Misa/Entrada). Un solo acomodo para todos
  // los tipos, como en Canva: la línea dorada continua la pone el
  // contenedor (absoluta) y cada hito pone su rombo en la columna central.
  const renderItinerarioItem = (
    item: { hora?: string; titulo?: string; tituloEn?: string; tipoIcono?: string },
    key: number
  ) => {
    const hora = item.hora || "";
    const titulo = isEn ? item.tituloEn || item.titulo || "" : item.titulo || "";
    const icono = item.tipoIcono || "party";
    const tituloBloque = (venue?: string) => (
      <>
        <span className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-white tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
          {hora}
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ELEGANT_ROSE_ASSETS.goldDividerLine}
          onError={(e) => {
            (e.target as HTMLImageElement).src = ELEGANT_ROSE_ASSETS.s3.goldDividerLine;
          }}
          alt=""
          className="w-28 sm:w-32 h-auto my-1 object-contain"
        />
        <span className="font-['Cinzel',serif] text-base sm:text-lg font-bold tracking-[0.2em] uppercase text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
          {titulo}
        </span>
        {venue && (
          <span className="font-['Cinzel',serif] text-[11px] sm:text-xs uppercase text-white font-medium tracking-wide leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] mt-1 px-1">
            {venue}
          </span>
        )}
      </>
    );
    // Sin URL de mapa (getMapDirectionsUrl devuelve "#") el botón no se
    // muestra: antes aparecía muerto.
    const botonMapa = (href: string) =>
      href === "#" ? null : (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3.5 bg-[#BE8A87] hover:bg-[#b07b78] text-white font-['Cinzel'] text-[10px] sm:text-[11px] tracking-[0.2em] uppercase py-1.5 px-6 rounded-full font-bold shadow-md transition inline-block drop-shadow active:scale-95 cursor-pointer"
      >
        GOOGLE MAPS
      </a>
    );
    if (icono === "church" && (data.mostrarCeremonia === false || !isSectionActive("ubicaciones"))) return null;
    if (icono === "car" && (data.mostrarRecepcion === false || !isSectionActive("ubicaciones"))) return null;
    const iconoSrc =
      icono === "church"
        ? { src: ELEGANT_ROSE_ASSETS.churchLineArt, s3: ELEGANT_ROSE_ASSETS.s3.churchLineArt, alt: "Church", cls: "w-24 sm:w-28 h-auto object-contain mx-auto drop-shadow-xl" }
        : icono === "car"
        ? { src: ELEGANT_ROSE_ASSETS.dressIllustration, s3: ELEGANT_ROSE_ASSETS.s3.dressIllustration, alt: "Quinceañera Dress", cls: "w-28 sm:w-32 h-auto object-contain mx-auto drop-shadow-2xl" }
        : icono === "crown"
        ? { src: ELEGANT_ROSE_ASSETS.coupleIcon, s3: ELEGANT_ROSE_ASSETS.s3.coupleIcon, alt: "Waltz", cls: "w-20 sm:w-24 h-auto object-contain mx-auto drop-shadow-xl" }
        : icono === "wine"
        ? { src: ELEGANT_ROSE_ASSETS.ballroomIcon, s3: ELEGANT_ROSE_ASSETS.s3.ballroomIcon, alt: "Dinner", cls: "w-24 sm:w-28 h-auto object-contain mx-auto drop-shadow-xl" }
        : icono === "banda"
        ? { src: ELEGANT_ROSE_ASSETS.bandaIcon, s3: ELEGANT_ROSE_ASSETS.s3.bandaIcon, alt: "Band", cls: "w-24 sm:w-28 h-auto object-contain mx-auto drop-shadow-xl" }
        : icono === "brindis"
        ? { src: ELEGANT_ROSE_ASSETS.brindisIcon, s3: ELEGANT_ROSE_ASSETS.s3.brindisIcon, alt: "Toast", cls: "w-24 sm:w-28 h-auto object-contain mx-auto drop-shadow-xl" }
        : icono === "pastel"
        ? { src: ELEGANT_ROSE_ASSETS.pastelIcon, s3: ELEGANT_ROSE_ASSETS.s3.pastelIcon, alt: "Cake", cls: "w-20 sm:w-24 h-auto object-contain mx-auto drop-shadow-xl" }
        : icono === "muneca"
        ? { src: ELEGANT_ROSE_ASSETS.munecaIcon, s3: ELEGANT_ROSE_ASSETS.s3.munecaIcon, alt: "Last Doll", cls: "w-20 sm:w-24 h-auto object-contain mx-auto drop-shadow-xl" }
        : { src: ELEGANT_ROSE_ASSETS.musicIcon, s3: ELEGANT_ROSE_ASSETS.s3.musicIcon, alt: "Party", cls: "w-20 sm:w-24 h-auto object-contain mx-auto drop-shadow-xl" };
    const venue = icono === "church" ? data.ceremoniaNombre || undefined : icono === "car" ? data.recepcionNombre || undefined : undefined;
    const mapaHref = icono === "church" ? churchMapUrl : icono === "car" ? ballroomMapUrl : "#";
    return (
      <div key={key} className="grid grid-cols-[1fr_24px_1fr] items-center gap-2 w-full text-center">
        <div className="flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={iconoSrc.src}
            onError={(e) => {
              (e.target as HTMLImageElement).src = iconoSrc.s3;
            }}
            alt={iconoSrc.alt}
            className={iconoSrc.cls}
          />
        </div>
        <div className="flex items-center justify-center">
          <div className="w-2.5 h-2.5 rotate-45 border border-[#f5db94] bg-[#cda052] shadow-sm" />
        </div>
        <div className="flex flex-col items-center justify-center">
          {tituloBloque(venue)}
          {botonMapa(mapaHref)}
        </div>
      </div>
    );
  };

  // Datos formateados de fecha para el bloque de la portada
  const eventDate = data.fechaEvento ? new Date(data.fechaEvento) : new Date("2026-07-18T16:00:00");
  const monthName = !isNaN(eventDate.getTime())
    ? eventDate.toLocaleDateString(isEn ? "en-US" : "es-ES", { month: "long" }).toUpperCase()
    : (isEn ? "JULY" : "JULIO");
  const dayName = !isNaN(eventDate.getTime())
    ? eventDate.toLocaleDateString(isEn ? "en-US" : "es-ES", { weekday: "long" }).toUpperCase()
    : (isEn ? "SUNDAY" : "DOMINGO");
  const dayNumber = !isNaN(eventDate.getTime())
    ? String(eventDate.getDate())
    : "18";
  // La hora sale de fechaEvento, igual que mes/día/día de semana (antes se
  // buscaba con regex dentro de fechaTextoPersonalizada, que formatFormalDate
  // arma SIN hora — por eso el medallón siempre mostraba 4:00 PM).
  const eventTime = !isNaN(eventDate.getTime())
    ? eventDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).toUpperCase()
    : "4:00 PM";

  // Color del texto (Sec. 1 del editor, configPlantilla.colorTexto):
  // el original es todo blanco; si se cambia, el <style> de abajo pinta
  // de ese color TODO el texto blanco de la invitación (títulos, párrafos,
  // horas, botones) para que siga siendo uniforme. Solo se acepta hex.
  // Fuente de caligrafía (Sec. 1 del editor, configPlantilla.fuenteScript):
  // "malibu" (Malibu Ring, la del original) o "alex" (Alex Brush, la
  // anterior). Sin tocar = Malibu Ring. Se aplica con la variable CSS
  // --er-script a los 13 títulos en caligrafía (nombre, Quinceañera,
  // Padrinos, Growing Up, ...), para que todos cambien juntos.
  const fuenteScript = ((data.configPlantilla as any)?.fuenteScript || "malibu") === "alex" ? "alex" : "malibu";
  const fuenteScriptStack = fuenteScript === "alex" ? "'Alex Brush', cursive" : "'Malibu Ring', 'Alex Brush', cursive";
  // Fuente y tamaño del texto de Details (Sec. 1 del editor,
  // configPlantilla.detallesFuente / detallesTamano): el cuerpo de
  // Vestimenta, Regalos y Hospedaje (Sec. 7, 8 y 18). Sin tocar =
  // Lora y Normal (14/16px): Normal es lo que ya está en vivo para
  // Hospedaje y lo que unifica todo Details. Los títulos
  // (CÓDIGO DE VESTIMENTA, REGALO, ALOJAMIENTO) siguen en Cinzel.
  const detallesFuenteRaw = ((data.configPlantilla as any)?.detallesFuente || "lora") as string;
  const detallesFuente = detallesFuenteRaw === "montserrat" || detallesFuenteRaw === "cormorant" ? detallesFuenteRaw : "lora";
  const detallesFuenteStack = detallesFuente === "montserrat" ? "'Montserrat', sans-serif" : detallesFuente === "cormorant" ? "'Cormorant Garamond', serif" : "'Lora', serif";
  const detallesTamanoRaw = ((data.configPlantilla as any)?.detallesTamano || "normal") as string;
  const detallesTamano = detallesTamanoRaw === "chico" || detallesTamanoRaw === "grande" ? detallesTamanoRaw : "normal";
  const detallesTamanoClase = detallesTamano === "chico" ? "text-xs sm:text-[13px]" : detallesTamano === "grande" ? "text-base sm:text-lg" : "text-sm sm:text-base";
  const colorTextoCrudo = ((data.configPlantilla as any)?.colorTexto || "").trim();
  const colorTexto = /^#[0-9a-fA-F]{3,8}$/.test(colorTextoCrudo) ? colorTextoCrudo : "#FFFFFF";
  const colorTextoEsBlanco = /^#(?:fff|ffffff)$/i.test(colorTexto);

  return (
    <div id="elegant-rose" className="min-h-screen flex justify-center bg-[#150D11] selection:bg-rose-300/30 antialiased font-['Lora',serif]" style={{ "--er-script": fuenteScriptStack, "--er-detalles-fuente": detallesFuenteStack } as React.CSSProperties}>
      {/* Sin tocar = blanco (no se emite nada); con otro color, todo el
          texto blanco de la invitación toma ese color. */}
      {!colorTextoEsBlanco && (
        <style>{`#elegant-rose .text-white { color: ${colorTexto} !important; }`}</style>
      )}
      {/* Audio Real */}
      {data.musicaUrl && isSectionActive("musica") && (
        <audio
          ref={audioRef}
          src={data.musicaUrl}
          preload="auto"
          loop
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
      )}

      {/* Intro del Sobre: gateada por Portada (antes se mostraba aunque
          la sección estuviera apagada). */}
      {!skipIntro && isSectionActive("portada") && (
        <EnvelopeIntro
          titulo={data.titulo}
          tipoEvento={data.tipoEvento}
          fechaTexto={data.fechaTextoPersonalizada || (isEn ? "SUNDAY, JULY 18 • 4:00 PM" : "DOMINGO 18 DE JULIO • 4:00 PM")}
          template={template}
          coverPhotoUrl={fotoFondoSobre || heroPhotoUrl}
          idiomaDefault={data.idiomaDefault || "bilingual"}
          reproducirMusicaAlAbrir={data.reproducirMusicaAlAbrir}
          destinatarioInicial={paraNombre}
          mostrarPara={mostrarPara}
          onOpen={handleEnvelopeOpen}
        />
      )}

      {/* Contenedor Principal Móvil (430px) */}
      <main className="relative w-full max-w-[430px] mx-auto min-h-screen text-white select-none overflow-x-hidden font-['Lora',serif] shadow-2xl" style={{ backgroundColor: fondoGeneral }}>
        {/* ══════════════════════════════════════════════════════════
            1. HERO SECTION: PORTADA EXACTA (SOPHIE DESIGN STUDIO)
               Silueta curva ondulada desde el borde superior absoluto (top-0),
               sin barra en el top, con resplandor blanco en la cursiva.
        ══════════════════════════════════════════════════════════ */}
        {isSectionActive("portada") && (
        <section className="relative isolate w-full max-w-[430px] min-h-screen mx-auto overflow-hidden flex flex-col items-center justify-center text-center select-none pt-4 pb-10 px-4">
          {/* Foto de Fondo Maestra (La Quinceañera en Cuerpo Completo) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroPhotoUrl}
            onError={(e) => {
              (e.target as HTMLImageElement).src = ELEGANT_ROSE_ASSETS.s3.heroPhoto;
            }}
            alt={data.titulo}
            className="absolute inset-0 w-full h-full object-cover object-top pointer-events-none"
          />

          {/* Capa de Contraste Suave */}
          <div className="absolute inset-0 bg-black/10 pointer-events-none" />

          {/* ======================================================== */}
          {/* SILUETA CENTRAL ONDULADA DESDE EL TOPE ABSOLUTO (top-0)   */}
          {/* ======================================================== */}
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-[340px] pointer-events-none select-none z-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ELEGANT_ROSE_ASSETS.frostedBlurStrip}
              onError={(e) => {
                (e.target as HTMLImageElement).src = ELEGANT_ROSE_ASSETS.s3.frostedBlurStrip;
              }}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-fill opacity-30"
            />
          </div>

          {/* Selector de Idioma Flotante Minimalista (Discreto y sin barra fija) */}
          <div className="absolute top-3 right-3 z-30 flex items-center gap-1 bg-black/35 backdrop-blur-md border border-white/30 rounded-full p-0.5 text-[9px] font-bold shadow-lg">
            <button
              onClick={() => setLang("en")}
              className={`px-2 py-0.5 rounded-full transition-all ${
                isEn ? "bg-white text-[#8A5155] shadow-xs" : "text-white/80 hover:text-white"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("es")}
              className={`px-2 py-0.5 rounded-full transition-all ${
                !isEn ? "bg-white text-[#8A5155] shadow-xs" : "text-white/80 hover:text-white"
              }`}
            >
              ES
            </button>
          </div>

          {/* Contenido en Primer Plano */}
          <div className="relative z-10 w-full max-w-[340px] mx-auto py-4 px-2 flex flex-col items-center text-center select-none my-auto">
            {/* 1. Texto en Arco Curvo Superior (SVG textPath) con espacio amplio.
                Los padres solo aparecen aquí: la casilla "Mis Padres" de la
                Sección 11 (showParents) oculta toda la curva. */}
            {showParents && (data.autorBendicion || parentsName) && (
            <div className="w-full flex justify-center -mb-2">
              <svg viewBox="0 0 380 70" className="w-[310px] sm:w-[340px] h-[55px] overflow-visible">
                <path id="curvePath" d="M 15,55 Q 190,12 365,55" fill="transparent" />
                <text className="font-['Cinzel'] text-[13px] sm:text-[14px] font-bold tracking-[0.22em] fill-white uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                  <textPath href="#curvePath" startOffset="50%" textAnchor="middle">
                    {data.autorBendicion || parentsName}
                  </textPath>
                </text>
              </svg>
            </div>
            )}

            {/* 2. Subtítulos Superiores */}
            <p className="font-['Cinzel'] text-xs sm:text-sm tracking-[0.28em] uppercase text-white font-bold mb-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
              {isEn ? "WARMLY INVITE YOU" : "LE INVITAN CORDIALMENTE"}
            </p>
            <p className="font-['Cinzel'] text-xs sm:text-sm tracking-[0.28em] uppercase text-white font-extrabold mb-1.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
              {isEn ? "TO CELEBRATE THE" : "A CELEBRAR LOS"}
            </p>

            {/* 3. Quinceañera con Resplandor Blanco */}
            {subtituloTexto !== "" && (
            <h1
              className="font-[family-name:var(--er-script)] text-6xl sm:text-7xl text-white my-1 leading-tight select-none"
              style={{
                filter:
                  "drop-shadow(0 0 10px rgba(255, 255, 255, 0.95)) drop-shadow(0 0 22px rgba(255, 255, 255, 0.65)) drop-shadow(0 4px 8px rgba(0,0,0,0.5))",
              }}
            >
              {subtituloTexto}
            </h1>
            )}

            {/* 4. Subtítulo Central */}
            <p className="font-['Cinzel'] text-xs sm:text-sm tracking-[0.3em] uppercase text-white font-bold my-1.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
              {isEn ? "OF THEIR DAUGHTER" : "DE SU HIJA"}
            </p>

            {/* 5. Nombre con Resplandor Blanco */}
            <h2
              className="font-[family-name:var(--er-script)] text-5xl sm:text-6xl text-white my-2 leading-tight select-none"
              style={{
                filter:
                  "drop-shadow(0 0 10px rgba(255, 255, 255, 0.95)) drop-shadow(0 0 22px rgba(255, 255, 255, 0.65)) drop-shadow(0 4px 8px rgba(0,0,0,0.5))",
              }}
            >
              {data.titulo}
            </h2>

            {/* 6. Bloque de Fecha Horizontal Elegante */}
            {medallonActivo && (
              <div className="w-full max-w-[300px] mx-auto mt-4 pt-2">
              {/* Mes Arqueado */}
              <div className="w-full flex justify-center -mb-1">
                <svg viewBox="0 0 180 38" className="w-32 h-7 overflow-visible">
                  <path id="curveMonth" d="M 12,32 Q 90,8 168,32" fill="transparent" />
                  <text className="font-['Cinzel'] text-[15px] font-bold tracking-[0.35em] fill-white uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                    <textPath href="#curveMonth" startOffset="50%" textAnchor="middle">
                      {monthName}
                    </textPath>
                  </text>
                </svg>
              </div>

              {/* Barra Central con Doble Línea: Día de la Semana | Número | Hora */}
              <div className="flex items-center justify-between w-full my-1">
                <div className="flex-1 flex flex-col justify-center items-center px-1">
                  <div className="w-full border-t border-white/70 mb-1" />
                  <span className="font-['Cinzel'] text-xs sm:text-sm tracking-[0.22em] uppercase text-white font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] text-center">
                    {dayName}
                  </span>
                  <div className="w-full border-b border-white/70 mt-1" />
                </div>

                <div className="px-3 flex flex-col items-center">
                  <span className="font-['Cinzel'] text-5xl sm:text-6xl font-bold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] leading-none">
                    {dayNumber}
                  </span>
                </div>

                <div className="flex-1 flex flex-col justify-center items-center px-1">
                  {mostrarHoraMedallon && (
                    <>
                      <div className="w-full border-t border-white/70 mb-1" />
                      <span className="font-['Cinzel'] text-xs sm:text-sm tracking-[0.22em] uppercase text-white font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] text-center">
                        {eventTime}
                      </span>
                      <div className="w-full border-b border-white/70 mt-1" />
                    </>
                  )}
                </div>
              </div>

              {/* Dirección / Locación */}
              {venueHeroNombre !== "" && isSectionActive("ubicaciones") && (
                <p className="font-['Cinzel'] text-xs sm:text-sm tracking-[0.22em] uppercase text-white font-bold mt-3 leading-relaxed drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  {venueHeroNombre}
                </p>
              )}
              {venueHeroEsRecepcion && data.recepcionDireccion && isSectionActive("ubicaciones") && (
                <p className="font-['Cinzel'] text-xs sm:text-[13px] tracking-[0.18em] uppercase text-white font-semibold mt-1 leading-relaxed drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  {data.recepcionDireccion}
                </p>
              )}

              {/* Botón Google Maps elegante y legible a juego con Canva:
                  el mapa del venue que se muestra; sin URL no aparece. */}
              {isSectionActive("ubicaciones") && venueHeroNombre !== "" && heroMapUrl !== "#" && (
                <a
                href={heroMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3.5 bg-[#BE8A87] hover:bg-[#b07b78] text-white font-['Cinzel'] text-[10px] sm:text-[11px] tracking-[0.2em] uppercase py-1.5 px-6 rounded-full font-bold shadow-md transition inline-block drop-shadow active:scale-95 cursor-pointer"
              >
                GOOGLE MAPS
              </a>
              )}
            </div>
            )}
          </div>
        </section>
        )}

        {/* ══════════════════════════════════════════════════════════
            2. REPRODUCTOR DE MÚSICA CON FONDO DE ROSAS BLANCAS
        ══════════════════════════════════════════════════════════ */}
        {isSectionActive("musica") && data.musicaUrl && (
        <section
          className="relative w-full bg-cover bg-center overflow-hidden"
          style={fondoSeccion(ELEGANT_ROSE_ASSETS.rosesBg, cpFondos.musicaFondoImagen, cpFondos.musicaFondoColor)}
        >
          <WavyColumn>
            {/* Tarjeta Álbum Polaroid con Mariposas */}
            <div className="w-52 bg-white/90 p-3 rounded-2xl shadow-2xl border border-white text-stone-800 text-center relative group">
              <div className="w-full aspect-square rounded-xl overflow-hidden mb-2 bg-rose-50 shadow-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroPhotoUrl}
                  alt="Track"
                  className="w-full h-full object-cover"
                />
              </div>

              {data.musicaTitulo && (
                <p className="font-['Cinzel'] text-xs sm:text-sm tracking-wider text-[#5A3E44] font-bold truncate">
                  {data.musicaTitulo}
                </p>
              )}
              {musicaEncabezadoTexto !== "" && (
                <p className="text-xs text-stone-600 font-medium truncate">
                  {musicaEncabezadoTexto}
                </p>
              )}

              {/* Barra de progreso */}
              <div className="w-full bg-stone-200 h-1.5 rounded-full my-2.5 overflow-hidden">
                <div
                  className={`bg-[#CE8486] h-full ${
                    isPlaying ? "w-2/3 animate-pulse" : "w-1/3"
                  } transition-all duration-500`}
                />
              </div>

              {/* Botones de control */}
              <div className="flex items-center justify-center gap-5 text-stone-700 py-1">
                <button type="button" onClick={skipBack} className="hover:text-stone-900 transition cursor-pointer" aria-label="Reiniciar canción">
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="w-9 h-9 rounded-full bg-[#CE8486] text-white flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                </button>
                <button type="button" onClick={skipForward} className="hover:text-stone-900 transition cursor-pointer" aria-label="Adelantar 10 segundos">
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>
            </div>
          </WavyColumn>
        </section>
        )}

        {/* ══════════════════════════════════════════════════════════
            DEDICATORIA: MENSAJE + 2 POLAROIDS (EDITABLE EN SECCIÓN 3)
        ══════════════════════════════════════════════════════════ */}
        {isSectionActive("dedicatoria") && dedicatoriaHayContenido && (
        <section
          className="relative w-full bg-cover bg-center overflow-hidden"
          style={fondoSeccion(ELEGANT_ROSE_ASSETS.rosesBg, cpFondos.dedicatoriaFondoImagen, cpFondos.dedicatoriaFondoColor)}
        >
          <div className="absolute inset-0 bg-[#1C1016]/60" />
          <WavyColumn className="py-12">
            <p className="font-['Cinzel'] text-[11px] tracking-[0.35em] uppercase text-[#D4AF37] font-bold select-none">
              {isEn ? "Dedication" : "Dedicatoria"}
            </p>
            {dedicatoriaTituloTexto !== "" && (
              <h3 className="font-[family-name:var(--er-script)] text-5xl sm:text-6xl text-white drop-shadow-md select-none leading-none mt-1">
                {dedicatoriaTituloTexto}
              </h3>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ELEGANT_ROSE_ASSETS.crown}
              alt="Corona"
              className="w-9 h-auto my-2.5 opacity-95 drop-shadow-md"
            />
            {dedicatoriaMensaje !== "" && renderParrafos(dedicatoriaMensaje, "font-['Lora',serif] italic text-lg sm:text-xl text-white font-medium leading-relaxed mt-2 px-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]")}
            {(data.fotoInfanciaUrl || data.fotoActualUrl) && (
              <div className="flex justify-center gap-4 w-full mt-8">
                {data.fotoInfanciaUrl && (
                  <div className="w-[44%] max-w-[170px] text-center">
                    <div className="relative w-full aspect-[3/4] overflow-hidden rounded-xl border-2 border-[#D4AF37]/60 shadow-xl">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={data.fotoInfanciaUrl}
                        alt={isEn ? "As a little girl" : "De niña"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="font-['Lora',serif] italic text-sm text-white mt-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                      {isEn ? "As a little girl" : "De niña"}
                    </p>
                  </div>
                )}
                {data.fotoActualUrl && (
                  <div className="w-[44%] max-w-[170px] text-center">
                    <div className="relative w-full aspect-[3/4] overflow-hidden rounded-xl border-2 border-[#D4AF37]/60 shadow-xl">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={data.fotoActualUrl}
                        alt={isEn ? "Today" : "Hoy"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="font-['Lora',serif] italic text-sm text-white mt-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                      {isEn ? "Today" : "Hoy"}
                    </p>
                  </div>
                )}
              </div>
            )}
          </WavyColumn>
        </section>
        )}

        {/* ══════════════════════════════════════════════════════════
            3. GROWING UP: CASTILLO & TIRAS DE PELÍCULA NEGATIVAS
        ══════════════════════════════════════════════════════════ */}
        {isSectionActive("historia") && hitos.length > 0 && (
        <section
          id="growing-up"
          className="relative w-full bg-cover bg-top overflow-hidden"
          style={fondoSeccion(ELEGANT_ROSE_ASSETS.castlePhoto, cpFondos.historiaFondoImagen, cpFondos.historiaFondoColor)}
        >
          <WavyColumn className="py-12">
            {historiaTituloTexto.trim() !== "" && (
              <>
                <h3 className="font-[family-name:var(--er-script)] text-5xl sm:text-6xl text-white drop-shadow-md select-none leading-none">
                  {historiaTituloLinea1}
                </h3>
                {historiaTituloLinea2 !== "" && (
                  <p className="font-[family-name:var(--er-script)] text-4xl sm:text-5xl text-white drop-shadow-md select-none -mt-2">
                    {historiaTituloLinea2}
                  </p>
                )}
              </>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ELEGANT_ROSE_ASSETS.crown}
              alt="Corona"
              className="w-9 h-auto my-2.5 opacity-95 drop-shadow-md"
            />

            {/* Marcos de Tiras de Película Celuloide con Perforaciones y Mariposas */}
            <div className="space-y-12 w-full max-w-[280px] mt-6">
              {hitos.map((hito, idx) => (
                <div key={idx} className="text-center group">
                  {/* Marco Filmstrip Auténtico con Foto Integrada: inclinado
                      alterno como en Canva (par -2°, impar +2°) */}
                  <div className={`relative w-full aspect-square max-w-[270px] mx-auto ${idx % 2 === 0 ? "-rotate-2" : "rotate-2"}`}>
                    {/* Foto recortada dentro de la ventana de celuloide */}
                    <div className="absolute top-[13.5%] bottom-[13.5%] left-[4.5%] right-[4.5%] overflow-hidden bg-black flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={hito.foto}
                        alt={hito.titulo}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    {/* Marco de película fotográfica auténtica overlay */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ELEGANT_ROSE_ASSETS.polaroidFrame}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = ELEGANT_ROSE_ASSETS.s3.polaroidFrame;
                      }}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-fill pointer-events-none drop-shadow-2xl"
                    />

                    {/* Mariposas del original en las esquinas inferiores,
                        grandes como en Canva (antes: dos maripositas de 40px) */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ELEGANT_ROSE_ASSETS.butterflyLeft}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = ELEGANT_ROSE_ASSETS.s3.butterflyLeft;
                      }}
                      alt=""
                      className="absolute -bottom-3 -left-3 w-16 h-auto object-contain drop-shadow-lg -rotate-12 pointer-events-none"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ELEGANT_ROSE_ASSETS.butterflyRight}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = ELEGANT_ROSE_ASSETS.s3.butterflyRight;
                      }}
                      alt=""
                      className="absolute -bottom-3 -right-3 w-16 h-auto object-contain drop-shadow-lg rotate-12 pointer-events-none"
                    />
                  </div>

                  {/* Fecha elegante en Bodoni Moda itálica */}
                  <p className="font-['Cinzel',serif] italic text-2xl sm:text-3xl text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] mt-3">
                    {hito.fecha}
                  </p>

                  {/* Título del hito (editable en Sec. 15): antes solo iba
                      al alt de la foto. Vacío = no se muestra la línea. */}
                  {hito.titulo !== "" && (
                    <p className="font-['Cinzel'] text-[11px] sm:text-xs tracking-[0.3em] uppercase text-white font-bold mt-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                      {hito.titulo}
                    </p>
                  )}

                  {/* Descripción altamente legible */}
                  <p className="font-['Lora',serif] text-sm sm:text-[15px] text-white font-medium leading-relaxed mt-1.5 px-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                    {hito.texto}
                  </p>
                </div>
              ))}
            </div>

            {/* Frase Cierre Growing Up */}
            {cierreGrowingUp !== "" && (
              <div className="mt-10 border-t border-white/30 pt-4 w-full">
                <p className="font-['Cinzel'] text-xs sm:text-[13px] tracking-[0.2em] uppercase text-white font-bold leading-relaxed drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                  {cierreGrowingUp}
                </p>
              </div>
            )}
          </WavyColumn>
        </section>
        )}

        {/* ══════════════════════════════════════════════════════════
            4. THE COUNTDOWN CON FONDO DE ROSAS BLANCAS
        ══════════════════════════════════════════════════════════ */}
        {isSectionActive("cuentaRegresiva") && (
        <section
          className="relative w-full bg-cover bg-center overflow-hidden"
          style={fondoSeccion(ELEGANT_ROSE_ASSETS.rosesBg, cpFondos.countdownFondoImagen, cpFondos.countdownFondoColor)}
        >
          <WavyColumn className="py-12">
            {countdownEncabezadoTexto !== "" && (
              <h3 className="font-[family-name:var(--er-script)] text-5xl text-white select-none">
                {countdownEncabezadoTexto}
              </h3>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ELEGANT_ROSE_ASSETS.crown}
              alt="Corona"
              className="w-7 h-auto my-1.5 opacity-90 drop-shadow"
            />
            <p className="font-['Cinzel'] text-xs sm:text-[13px] tracking-[0.25em] uppercase text-white font-bold mb-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
              {isEn ? "TO SWEET QUINCE DAY HAS BEGUN!" : "¡RUMBO A LOS QUINCE AÑOS!"}
            </p>

            {/* 4 Píldoras de Cuenta Regresiva */}
            <div className="grid grid-cols-4 gap-2.5 w-full max-w-[300px]">
              <div className="bg-white/20 backdrop-blur-md rounded-2xl py-3.5 border border-white/40 shadow-xl text-center">
                <span className="block font-['Cinzel'] text-3xl sm:text-4xl font-bold text-white drop-shadow-md">
                  {String(timeLeft.days).padStart(2, "0")}
                </span>
                <span className="text-[10px] sm:text-xs uppercase tracking-widest text-white font-bold drop-shadow-sm mt-1 block">
                  {isEn ? "Days" : "Días"}
                </span>
              </div>
              <div className="bg-white/20 backdrop-blur-md rounded-2xl py-3.5 border border-white/40 shadow-xl text-center">
                <span className="block font-['Cinzel'] text-3xl sm:text-4xl font-bold text-white drop-shadow-md">
                  {String(timeLeft.hours).padStart(2, "0")}
                </span>
                <span className="text-[10px] sm:text-xs uppercase tracking-widest text-white font-bold drop-shadow-sm mt-1 block">
                  {isEn ? "Hours" : "Horas"}
                </span>
              </div>
              <div className="bg-white/20 backdrop-blur-md rounded-2xl py-3.5 border border-white/40 shadow-xl text-center">
                <span className="block font-['Cinzel'] text-3xl sm:text-4xl font-bold text-white drop-shadow-md">
                  {String(timeLeft.minutes).padStart(2, "0")}
                </span>
                <span className="text-[10px] sm:text-xs uppercase tracking-widest text-white font-bold drop-shadow-sm mt-1 block">
                  {isEn ? "Mins" : "Min"}
                </span>
              </div>
              <div className="bg-white/20 backdrop-blur-md rounded-2xl py-3.5 border border-white/40 shadow-xl text-center">
                <span className="block font-['Cinzel'] text-3xl sm:text-4xl font-bold text-white drop-shadow-md">
                  {String(timeLeft.seconds).padStart(2, "0")}
                </span>
                <span className="text-[10px] sm:text-xs uppercase tracking-widest text-white font-bold drop-shadow-sm mt-1 block">
                  {isEn ? "Secs" : "Seg"}
                </span>
              </div>
            </div>

            <p className="font-[family-name:var(--er-script)] text-3xl sm:text-4xl text-white mt-8 select-none drop-shadow-md">
              {isEn ? "I can’t wait to celebrate with you!" : "¡No puedo esperar para celebrar contigo!"}
            </p>
          </WavyColumn>
        </section>
        )}

        {/* ══════════════════════════════════════════════════════════
            5. THE BIG DAY / ITINERARIO SOBRE VESTIDO ROSA
               Réplica exacta de Canva (media_1791270959870.png)
        ══════════════════════════════════════════════════════════ */}
        {isSectionActive("itinerario") && (
        <section
          className="relative w-full bg-cover bg-bottom overflow-hidden select-none"
          style={fondoSeccion(heroPhotoUrl, cpFondos.itinerarioFondoImagen, cpFondos.itinerarioFondoColor)}
        >
          <WavyColumn className="py-12">
            {/* Header: The Day + Corona + Sparkle Dust */}
            <div className="relative w-full flex items-center justify-center pt-2 pb-6">
              {/* Sparkle dust across the header (Sec. 9: mostrarBrilloItinerario;
                  sin tocar / true = se ve como hoy; false = no se renderiza). */}
              {cpFondos.mostrarBrilloItinerario !== false && (
              <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ELEGANT_ROSE_ASSETS.sparkleDust}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = ELEGANT_ROSE_ASSETS.s3.sparkleDust;
                }}
                alt=""
                className="absolute -top-4 left-1/2 -translate-x-1/2 w-[340px] max-w-none h-auto pointer-events-none opacity-85 select-none"
              />
              </>
              )}
              {itinerarioTituloTexto !== "" && (
              <div className="relative flex items-center justify-center gap-2.5 z-10">
                <h3
                  className="font-[family-name:var(--er-script)] text-5xl sm:text-6xl text-white select-none leading-none"
                  style={{
                    filter:
                      "drop-shadow(0 0 10px rgba(255, 255, 255, 0.95)) drop-shadow(0 0 22px rgba(255, 255, 255, 0.6)) drop-shadow(0 4px 8px rgba(0,0,0,0.6))",
                  }}
                >
                  {itinerarioTituloTexto}
                </h3>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ELEGANT_ROSE_ASSETS.crownHeader}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = ELEGANT_ROSE_ASSETS.s3.crownHeader;
                  }}
                  alt="Crown"
                  className="w-12 sm:w-14 h-auto object-contain -mt-3 drop-shadow-md select-none"
                />
              </div>
              )}
            </div>

            {/* Contenedor de Itinerario (dinámico: lo que se edita en la Sección 9) */}
            <div className="relative w-full max-w-[310px] space-y-6 mt-2 pb-2">
              {/* Línea dorada continua como en Canva: absoluta en el
                  contenedor, cada hito pone su rombo encima en el centro. */}
              <div aria-hidden="true" className="absolute left-1/2 top-10 bottom-10 w-[1.5px] -translate-x-1/2 bg-[linear-gradient(to_bottom,transparent_0%,#e8c872_8%,#e8c872_92%,transparent_100%)] pointer-events-none" />
              {itinerarioItems.map((item, i) => renderItinerarioItem(item, i))}
            </div>
          </WavyColumn>
        </section>
        )}

        {/* ══════════════════════════════════════════════════════════
            6. CORTE DE HONOR CON FONDO DE ROSAS CREMA
        ══════════════════════════════════════════════════════════ */}
        {isSectionActive("corteHonor") && (
        <section
          className="relative w-full bg-cover bg-center overflow-hidden"
          style={fondoSeccion(ELEGANT_ROSE_ASSETS.peachBg, cpFondos.corteFondoImagen, cpFondos.corteFondoColor)}
        >
          <WavyColumn className="py-12">
            {/* Quinceañera */}
            {showQuinceanera && quinceaneraName !== "" && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ELEGANT_ROSE_ASSETS.crown} alt="Crown" className="w-16 sm:w-20 h-auto object-contain drop-shadow-md select-none" />
                <p className="font-['Cinzel'] text-xs sm:text-sm font-bold tracking-[0.25em] uppercase text-white drop-shadow-sm mt-3 mb-2">
                  QUINCEAÑERA
                </p>
                <p className="font-['Cinzel'] text-sm sm:text-base uppercase tracking-widest text-white font-bold mb-8 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                  {quinceaneraName}
                </p>
              </>
            )}

            {/* Mini Quinceañera */}
            {showMiniQuinceanera && (
              <>
                <p className="font-['Cinzel'] text-xs sm:text-sm font-bold tracking-[0.25em] uppercase text-white drop-shadow-sm">
                  {isEn ? "JUNIOR QUINCEAÑERA" : "MINI QUINCEAÑERA"}
                </p>
                <p className="font-['Cinzel'] text-sm sm:text-base uppercase tracking-widest text-white font-bold mb-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                  {miniQuinceaneraName}
                </p>
              </>
            )}

            {/* Padrinos */}
            {showPadrinos && (
              <>
                {cortePadrinosTituloTexto !== "" && (
                <h3 className="font-[family-name:var(--er-script)] text-5xl sm:text-6xl text-white select-none drop-shadow-md">
                  {cortePadrinosTituloTexto}
                </h3>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ELEGANT_ROSE_ASSETS.crown} alt="Crown" className="w-7 h-auto my-1.5 opacity-90 drop-shadow" />
                <p className="font-['Cinzel'] text-sm sm:text-base uppercase tracking-widest text-white font-bold mb-8 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                  {padrinosArr.join(" & ")}
                </p>
              </>
            )}

            {/* Quince Court */}
            {showChambelan && (
              <>
                {corteChambelanTituloTexto !== "" && (
                <h3 className="font-[family-name:var(--er-script)] text-5xl sm:text-6xl text-white select-none drop-shadow-md">
                  {corteChambelanTituloTexto}
                </h3>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ELEGANT_ROSE_ASSETS.crown} alt="Crown" className="w-7 h-auto my-1.5 opacity-90 drop-shadow" />
                <p className="font-['Cinzel'] text-sm sm:text-base uppercase tracking-widest text-white font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                  {chambelanName}
                </p>
                <p className="font-['Cinzel'] text-xs sm:text-[13px] tracking-widest uppercase text-white mb-6 font-semibold drop-shadow-sm">
                  {isEn ? "CHAMBERLAIN OF HONOR" : "CHAMBELÁN DE HONOR"}
                </p>
              </>
            )}

            {/* Mini Chambelán */}
            {showMiniChambelan && (
              <>
                <p className="font-['Cinzel'] text-xs sm:text-sm font-bold tracking-[0.25em] uppercase text-white drop-shadow-sm">
                  {isEn ? "JUNIOR ESCORT" : "MINI CHAMBELÁN"}
                </p>
                <p className="font-['Cinzel'] text-sm sm:text-base uppercase tracking-widest text-white font-bold mb-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                  {miniChambelanName}
                </p>
              </>
            )}

            {/* Damas */}
            {showDamas && (
              <>
                <p className="font-['Cinzel'] text-xs sm:text-sm font-bold tracking-[0.25em] uppercase text-white mt-3 mb-2 drop-shadow-sm">
                  DAMAS
                </p>
                <div className="space-y-1 text-xs sm:text-sm font-['Cinzel'] tracking-wider text-white font-medium drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                  {damasArr.map((dama: string, i: number) => (
                    <p key={i}>{dama}</p>
                  ))}
                </div>
              </>
            )}

            {/* Damitas de Hojitas */}
            {showDamitasHojitas && (
              <>
                <p className="font-['Cinzel'] text-xs sm:text-sm font-bold tracking-[0.25em] uppercase text-white mt-6 mb-2 drop-shadow-sm">
                  {isEn ? "FLOWER GIRLS" : "DAMITAS DE HOJITAS"}
                </p>
                <div className="space-y-1 text-xs sm:text-sm font-['Cinzel'] tracking-wider text-white font-medium drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                  {damitasArr.map((damita: string, i: number) => (
                    <p key={i}>{damita}</p>
                  ))}
                </div>
              </>
            )}

            {/* Chambelanes */}
            {showChambelanes && (
              <>
                <p className="font-['Cinzel'] text-xs sm:text-sm font-bold tracking-[0.25em] uppercase text-white mt-6 mb-2 drop-shadow-sm">
                  CHAMBELANES
                </p>
                <div className="space-y-1 text-xs sm:text-sm font-['Cinzel'] tracking-wider text-white font-medium drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                  {chambelanesArr.map((chambelan: string, i: number) => (
                    <p key={i}>{chambelan}</p>
                  ))}
                </div>
              </>
            )}

            {/* Agradecimiento especial */}
            {agradecimientoMensaje !== "" && (
              <div className="mt-8">
                {agradecimientoTituloTexto !== "" && (
                  <p className="font-['Cinzel'] text-xs sm:text-sm font-bold tracking-[0.25em] uppercase text-white mb-2 drop-shadow-sm">
                    {agradecimientoTituloTexto}
                  </p>
                )}
                <p className="text-xs sm:text-[13px] text-white font-medium max-w-[280px] mx-auto leading-relaxed drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                  {agradecimientoMensaje}
                </p>
              </div>
            )}
          </WavyColumn>
        </section>
        )}

        {/* ══════════════════════════════════════════════════════════
            7. DETAILS CON FONDO DE BOUQUET DE ROSAS
        ══════════════════════════════════════════════════════════ */}
        <section
          className="relative w-full bg-cover bg-center overflow-hidden"
          style={fondoSeccion(ELEGANT_ROSE_ASSETS.bouquetBg, cpFondos.detailsFondoImagen, cpFondos.detailsFondoColor)}
        >
          <WavyColumn className="py-12">
            {detailsTituloTexto !== "" && (
            <h3 className="font-[family-name:var(--er-script)] text-5xl sm:text-6xl text-white select-none drop-shadow-md">
              {detailsTituloTexto}
            </h3>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ELEGANT_ROSE_ASSETS.crown} alt="Crown" className="w-7 h-auto my-1.5 opacity-90 drop-shadow" />

            {/* Dress Code */}
            {isSectionActive("dressCode") && (
            <div className="mt-6 mb-6">
              {dressCodeEncabezadoTexto !== "" && (
              <p className="font-['Cinzel'] text-xs sm:text-sm font-bold tracking-[0.25em] uppercase text-white drop-shadow-sm">
                {dressCodeEncabezadoTexto}
              </p>
              )}
              <div className="w-24 h-auto mx-auto my-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ELEGANT_ROSE_ASSETS.dressIllustration}
                  alt="Dress Code"
                  className="w-full h-full object-contain drop-shadow-xl"
                />
              </div>
              {dressCodeTituloTexto !== "" && (
                <p className="font-['Cinzel'] text-xs sm:text-sm tracking-wider uppercase text-white font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                  {dressCodeTituloTexto}
                </p>
              )}
              {dressCodeNotaTexto !== "" && (
                <p className={`font-[family-name:var(--er-detalles-fuente)] ${detallesTamanoClase} text-white font-medium max-w-[280px] mx-auto leading-relaxed mt-1.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]`}>
                  {dressCodeNotaTexto}
                </p>
              )}
              {coloresReservadosTexto !== "" && (
                <p className={`font-[family-name:var(--er-detalles-fuente)] ${detallesTamanoClase} italic text-white/90 font-medium max-w-[280px] mx-auto leading-relaxed mt-1.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]`}>
                  {coloresReservadosTexto}
                </p>
              )}
            </div>
            )}

            {/* Gifts */}
            {isSectionActive("mesaRegalos") && (
            <div className="my-6">
              {regalosTitulo !== "" && (
                <>
                  <p className="font-['Cinzel'] text-xs sm:text-sm font-bold tracking-[0.25em] uppercase text-white drop-shadow-sm">
                    {regalosTitulo}
                  </p>
                  <div className="w-40 h-auto mx-auto my-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ELEGANT_ROSE_ASSETS.heartDivider}
                      alt="Gifts"
                      className="w-full h-full object-contain drop-shadow-md"
                    />
                  </div>
                </>
              )}
              {regalosMensajeTexto !== "" && (
                <p className={`font-[family-name:var(--er-detalles-fuente)] ${detallesTamanoClase} text-white font-medium max-w-[280px] mx-auto leading-relaxed drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]`}>
                  {regalosMensajeTexto}
                </p>
              )}
              {/* Cuentas de regalo: dinámico, como en Blue Butterfly / Blush.
                  Cada opción aparece SOLO si tiene dato guardado en la Sec. 8;
                  sin datos no se muestra nada. */}
              {(data.regalosZelle || data.regalosCashApp) && (
                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
                  {data.regalosZelle && (
                    <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-white/25 border border-white/60 text-white rounded-full text-[11px] sm:text-xs shadow-md backdrop-blur-sm drop-shadow">
                      <span className="font-bold text-white">Zelle:</span> {data.regalosZelle}
                    </span>
                  )}
                  {data.regalosCashApp && (
                    <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-white/25 border border-white/60 text-white rounded-full text-[11px] sm:text-xs shadow-md backdrop-blur-sm drop-shadow">
                      <span className="font-bold text-white">Cash App:</span> {data.regalosCashApp}
                    </span>
                  )}
                </div>
              )}
              {sanitizeUrl(data.wishlistUrl) && (
                <a
                  href={sanitizeUrl(data.wishlistUrl) as string}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-3.5 bg-white/25 border border-white/60 text-white font-['Cinzel'] text-[10px] sm:text-xs tracking-[0.2em] uppercase py-2 px-6 rounded-full hover:bg-white/40 transition font-semibold shadow-md backdrop-blur-sm drop-shadow"
                >
                  WISHLIST
                </a>
              )}
            </div>
            )}

            {/* Accommodation */}
            {isSectionActive("accommodation") && accommodationTexto !== "" && (
            <div className="my-6">
              {accommodationTituloTexto !== "" && (
              <p className="font-['Cinzel'] text-xs sm:text-sm font-bold tracking-[0.25em] uppercase text-white drop-shadow-sm">
                {accommodationTituloTexto}
              </p>
              )}
              <div
                className={`font-[family-name:var(--er-detalles-fuente)] ${detallesTamanoClase} text-white font-medium max-w-[280px] mx-auto leading-relaxed mt-1.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] [&>p]:mb-3 [&>p:last-child]:mb-0`}
                dangerouslySetInnerHTML={{ __html: accommodationHtml }}
              />
            </div>
            )}

            {/* Thank you */}
            <div className="mt-8 pt-4 border-t border-white/30 w-full">
              {detallesCierreTexto !== "" && (
              <p className="font-['Cinzel'] text-xs sm:text-[13px] tracking-widest uppercase text-white/95 mb-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] font-semibold">
                {detallesCierreTexto}
              </p>
              )}
              {despedidaTituloTexto !== "" && (
              <h4 className="font-[family-name:var(--er-script)] text-5xl sm:text-6xl text-white select-none drop-shadow-md">
                {despedidaTituloTexto}
              </h4>
              )}
            </div>
          </WavyColumn>
        </section>

        {/* ══════════════════════════════════════════════════════════
            8. PLEASE RSVP CON FONDO DE PÉTALOS DE ROSA
        ══════════════════════════════════════════════════════════ */}
        {isSectionActive("rsvp") && (
        <section
          id="rsvp"
          className="relative w-full bg-cover bg-center overflow-hidden"
          style={fondoSeccion(ELEGANT_ROSE_ASSETS.petalsBg, cpFondos.rsvpFondoImagen, cpFondos.rsvpFondoColor)}
        >
          <WavyColumn className="py-12">
            {rsvpEncabezadoTexto !== "" && (
            <h3 className="font-[family-name:var(--er-script)] text-5xl sm:text-6xl text-white select-none drop-shadow-md">
              {rsvpEncabezadoTexto}
            </h3>
            )}

            {/* Letras Doradas Gigantes RSVP */}
            {rsvpEncabezadoGrandeTexto !== "" && (
            <h2 className="font-['Cinzel'] text-6xl sm:text-7xl font-bold tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-rose-100 to-amber-300 my-1 drop-shadow-lg">
              {rsvpEncabezadoGrandeTexto}
            </h2>
            )}

            {rsvpFechaLimiteTexto && (
              <p className="font-['Cinzel'] text-xs sm:text-[13px] tracking-widest uppercase text-white mb-6 font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                {rsvpFechaLimiteTexto}
              </p>
            )}

            <div className="w-full max-w-[320px]">
              <DynamicRsvpForm
                slug={data.slug || "isabella-xv"}
                eventTitle={data.titulo}
                eventDate={data.fechaEvento}
                ceremoniaMapUrl={data.ceremoniaMapUrl}
                recepcionMapUrl={data.recepcionMapUrl}
                telefonoWhatsapp={data.telefonoWhatsappRsvp}
                primaryColor="#8B4513"
                accentBgColor="bg-white/95"
                botonTexto={(data.configPlantilla as any)?.rsvpBotonTexto}
                botonTextoEn={(data.configPlantilla as any)?.rsvpBotonTextoEn}
                {...rsvpProps}
                lang={lang}
                permiteSms={data.permiteSms}
                tipoPlan={data.tipoPlan}
                modalidadRsvp={data.modalidadRsvp || undefined}
                maxPasesPorInvitado={data.maxPasesPorInvitado}
                permitirConfirmacionTelefono={data.permitirConfirmacionTelefono !== false}
              />
            </div>
          </WavyColumn>
        </section>
        )}

        {/* ══════════════════════════════════════════════════════════
            10. DEDICATORIA FINAL — mensaje de agradecimiento al cierre
        ══════════════════════════════════════════════════════════ */}
        {isSectionActive("dedicatoriaFinal") && dedicatoriaFinalTexto !== "" && (
        <section
          className="relative w-full overflow-hidden"
          style={{ backgroundColor: "#1C1016" }}
        >
          <WavyColumn className="py-12">
            <p className="font-['Cinzel'] text-[11px] tracking-[0.35em] uppercase text-[#D4AF37] font-bold select-none">
              {isEn ? "Dedication" : "Dedicatoria"}
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ELEGANT_ROSE_ASSETS.crown}
              alt="Corona"
              className="w-9 h-auto my-2.5 opacity-95 drop-shadow-md"
            />
            {renderParrafos(dedicatoriaFinalTexto, "font-['Lora',serif] italic text-lg sm:text-xl text-white font-medium leading-relaxed mt-2 px-2 max-w-[560px] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]")}
          </WavyColumn>
        </section>
        )}
      </main>
    </div>
  );
}
