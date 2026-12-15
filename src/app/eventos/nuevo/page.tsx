"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Check,
  Upload,
  Calendar,
  MapPin,
  MessageCircle,
  Bell,
  Music,
  Eye,
  Sliders,
  Share2,
  X,
  Copy,
  Edit3,
  Volume2,
  VolumeX,
  Lock,
  Globe,
  Users,
  PhoneCall,
  Loader2,
  Settings,
  Palette,
} from "lucide-react";
import { TEMPLATES, TemplateId } from "@/lib/templates";
import { InvitationData } from "@/components/invitation/InvitationMobileView";
import MobileSimulator from "@/components/preview/MobileSimulator";
import { optimizarImagen } from "@/lib/optimize-image";
import { ELEGANT_ROSE_HITOS_DEFAULTS } from "@/lib/templates/elegantRoseAssets";
import TemplateConfigDispatcher from "@/components/events/forms/TemplateConfigDispatcher";
import TemplateSectionBuilder from "@/components/admin/TemplateSectionBuilder";
import EventSettingsConfig from "@/components/admin/EventSettingsConfig";
import TemplatePickerGrid from "@/components/admin/TemplatePickerGrid";
import { getDataTemplateBase, getDataTemplateTitles, splitTemplatePayload } from "@/lib/data-template";
import { planInfo } from "@/lib/plan-info";

// Valores de ejemplo con los que arranca el formulario en modo crear (hallazgo 15)
const DEMO_INITIAL_VALUES = {
  titulo: "Magdalena",
  slug: "mi-celebracion",
  telefonoWhatsappRsvp: "18181234567",
  recepcionNombre: "Gran Salón Diamante",
};

// Títulos de ejemplo de todos los data-templates: si el título actual es uno
// de ellos, el usuario aún no personalizó el nombre (ver handleSelectTemplate).
const DEMO_TITLES = getDataTemplateTitles();

// Corte e itinerario de ejemplo con los que arranca el formulario (hallazgo 15).
// Desde 2026-10-30 (orden Abraham) YA NO bloquean el guardado: solo el slug bloquea.
const DEMO_ITINERARIO = [
  { hora: "4:00 PM", titulo: "Llegada de Invitados", tipoIcono: "welcome" },
  { hora: "5:00 PM", titulo: "Ceremonia Religiosa", tipoIcono: "entrance" },
  { hora: "7:00 PM", titulo: "Cena & Brindis", tipoIcono: "dinner" },
  { hora: "8:30 PM", titulo: "Vals y Fiesta", tipoIcono: "waltz" },
];
// Corte vacía con la que arrancan los eventos nuevos: antes venía con
// nombres de ejemplo (Magdalena, Jeremiah, ...) que se publicaban si la
// Sec. 11 no se tocaba. La quinceañera se muestra desde el título
// (el template usa corteHonor.quinceanera || titulo y el input de la
// Sec. 11 toma el título como valor inicial).
const DEMO_CORTE_HONOR = {
  quinceanera: "",
  showQuinceanera: true,
  miniQuinceanera: "",
  showMiniQuinceanera: true,
  chambelan: "",
  showChambelan: true,
  miniChambelan: "",
  showMiniChambelan: true,
  damas: [],
  showDamas: true,
  damitasHojitas: [],
  showDamitasHojitas: true,
  parents: "",
  showParents: true,
  padrinos: [],
  showPadrinos: true,
};

// Una foto es del usuario solo si vive bajo clientes/ (su carpeta en S3).
// Funciona con cualquier dominio (S3 directo, CloudFront o endpoint propio):
// las fotos de plantilla (Unsplash, /assets o templates/...) nunca se confunden
// con fotos del cliente, ni al revés.
function esFotoUsuario(url?: string | null): boolean {
  if (!url) return false;
  return url.includes("clientes/");
}

// Una foto es "de plantilla/stock" si NO fue subida por el usuario (hallazgo 12)
function esFotoDePreset(url?: string | null): boolean {
  if (!url) return true;
  return !esFotoUsuario(url);
}

function NuevoEventoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editSlug = searchParams.get("editar") || searchParams.get("slug");
  const isEditMode = Boolean(editSlug);
  const [isLoadingEdit, setIsLoadingEdit] = useState(Boolean(editSlug));
  // Hallazgo 1: si al guardar en modo "crear" el slug ya existía y se actualizó
  // ese evento, el editor pasa visualmente a modo edición ("Guardar Cambios")
  const [existingEventMode, setExistingEventMode] = useState(false);
  const effectiveEditMode = isEditMode || existingEventMode;
  const [step, setStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingS3, setUploadingS3] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  // Resultado de la última subida, por campo: se muestra junto al botón
  // ("✓ Foto subida" / "✗ error") hasta la siguiente subida.
  const [uploadEstado, setUploadEstado] = useState<{
    field: string;
    estado: "ok" | "error";
    mensaje?: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [slugError, setSlugError] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  // Título tecleado (o venido por ?nombre=): la invitación ya es de un cliente real
  const [tituloEditado, setTituloEditado] = useState(false);
  // La frase de fecha límite del RSVP: true si el usuario la escribió a mano
  // en la sección RSVP (entonces fecha/días/idioma ya no la sobreescriben).
  const [rsvpFraseManual, setRsvpFraseManual] = useState(false);
  const [rsvpFraseManualEn, setRsvpFraseManualEn] = useState(false);
  const [editorMode, setEditorMode] = useState<"sections" | "settings">("sections");
  // Sección activa del editor: se comparte con el preview del teléfono para
  // que al elegir una sección el teléfono se mueva a esa parte.
  const [activeSection, setActiveSection] = useState<string>("portada");
  const [showTemplateGrid, setShowTemplateGrid] = useState(
    !isEditMode && !searchParams.get("plantilla") && !searchParams.get("nombre")
  );

  // Sin popup: la selección de plantilla vive en una sección de la misma página.
  // Muestra la sección y baja hasta ella (la usan el botón del encabezado y
  // los botones "Cambiar plantilla" dentro de las pestañas).
  const openTemplateGrid = () => {
    setShowTemplateGrid(true);
    setTimeout(() => {
      document.getElementById("selector-plantilla")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  // Estados locales para inputs de corte de honor (evitar pérdida de comas al teclear)
  const [damasRaw, setDamasRaw] = useState<string | null>(null);
  const [damitasRaw, setDamitasRaw] = useState<string | null>(null);
  const [padrinosRaw, setPadrinosRaw] = useState<string | null>(null);

  // Estado del formulario
  const [formData, setFormData] = useState<InvitationData>(() => {
    const base: InvitationData = {
    slug: "mi-celebracion",
    tipoEvento: "QUINCEANERA",
    estiloPlantilla: "QUINCE_ROSADO",
    titulo: "Magdalena",
    subtitulo: "An Unforgettable Celebration Awaits",
    frasePersonalizada:
      "Hoy doy el hermoso paso de niña a señorita, rodeada de las personas que más amo en el mundo.",
    fechaEvento: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    fotoPortadaUrl:
      "/assets/template-quince-rosado/da616fa36a10f18a133b2dc0383a07d0.webp",
    fotoInfanciaUrl:
      "/assets/template-quince-rosado/083dc0c793669d4a4d4a782851e93f65.webp",
    fotoActualUrl:
      "/assets/template-quince-rosado/c0ec302539da1389b4c6b7d0b122ddd7.webp",
    fotoCierreUrl:
      "/assets/template-quince-rosado/4046b1a7e943f6186c4bd79419897578.webp",
    fotoZapato1Url: "",
    fotoZapato2Url: "",
    musicaUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    reproducirMusicaAlAbrir: true,
    telefonoWhatsappRsvp: "18181234567",
    emailOrganizador: "mama.valeria@example.com",
    aforoTotal: 200,
    fechaLimiteRsvp: "15 de Noviembre",
    maxPasesPorInvitado: 4,
    fotosInvitadosActivas: true,
    mostrarCeremonia: true,
    mostrarRecepcion: true,
    ceremoniaNombre: "Parroquia Nuestra Señora",
    ceremoniaDireccion: "Av. Las Flores 123",
    ceremoniaMapUrl: "https://maps.google.com",
    recepcionNombre: "Gran Salón Diamante",
    recepcionDireccion: "Blvd. Principal 456, Suite A",
    recepcionMapUrl: "https://maps.google.com",
    dressCodeTitulo: "Elegante y Formal",
    dressCodeNota: "Por favor reservamos tonos rosa pastel para la quinceañera.",
    dressCodeEtiqueta: "Formal & Rigurosa Etiqueta",
    dressCodeColoresReservados: "Tonos rosa pastel reservados para la quinceañera",
    countdownEncabezado: "Faltan sólo...",
    fechaPlacaMes: "NOVIEMBRE",
    fechaPlacaHora: "A LAS 4:00 PM",
    fechaPlacaLugar: "Gran Salón Diamante",
    regalosMensaje: "Tu presencia es nuestro mayor regalo. Disponemos de un cofre en la recepción.",
    regalosZelle: "",
    regalosCashApp: "",
    rsvpFechaLimite: "Favor de confirmar antes del 15 de Noviembre",
    rsvpFechaLimiteEn: "Please confirm before November 15",
    rsvpTitulo: "",
    rsvpTituloEn: "",
    rsvpSubtitulo: "",
    rsvpSubtituloEn: "",
    rsvpTelefonoTitulo: "",
    rsvpTelefonoTituloEn: "",
    rsvpDiasAntes: 15,
    coloresReservados: ["#FCECEE", "#FFFFFF"],
    itinerarioJson: DEMO_ITINERARIO,
    corteHonorJson: DEMO_CORTE_HONOR,
    mesaRegalosJson: {
      titulo: "Lluvia de Sobres",
      mensaje: "Tu presencia es nuestro mayor regalo. Disponemos de un cofre en la recepción.",
    },
    configPlantilla: {},
    modalidadRsvp: "HIBRIDO",
    permitirConfirmacionTelefono: true,
    bannerContactoActivo: false,
    bannerContactoTexto: "¿Te gustó esta invitación? Haz la tuya",
    bannerContactoTelefono: "(818) 299-4882",
    bannerContactoLlamar: true,
    bannerContactoSms: true,
    mostrarMesaRegalos: true,
    regalosMensajeEn: "",
    idiomaDefault: "es",
    };
    // Sembrar desde el data-template según ?plantilla= (antes del primer
    // render, para no parpadear datos de ejemplo de otra plantilla).
    if (!isEditMode) {
      const plantillaParam = searchParams.get("plantilla");
      if (plantillaParam) {
        const seed = getDataTemplateBase(plantillaParam);
        if (seed) {
          return {
            ...base,
            ...seed.topLevel,
            estiloPlantilla: plantillaParam as TemplateId,
            slug: base.slug,
            fechaEvento: base.fechaEvento,
            configPlantilla: { ...(base.configPlantilla || {}), ...seed.configPlantilla },
          };
        }
      }
    }
    return base;
  });


  const updateField = (field: keyof InvitationData, value: any) => {
    // El título tecleado marca la invitación como personalizada (ver handleSelectTemplate)
    if (field === "titulo") setTituloEditado(true);
    // La frase de fecha límite escrita a mano ya no se sobreescribe sola.
    if (field === "rsvpFechaLimite") setRsvpFraseManual(true);
    if (field === "rsvpFechaLimiteEn") setRsvpFraseManualEn(true);
    if (field === "slug") setSlugError(false);
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Helper para formatear fechas automáticamente en español o inglés
  const formatFormalDate = (dateInput: string | Date, lang: string = "es") => {
    if (!dateInput) return { formalText: "", mes: "", horaPlaca: "", diaSemana: "", diaNumero: "", anio: "" };

    let year = 2026, month = 9, day = 24, hours = 18, minutes = 0, dayOfWeek = 6;
    if (typeof dateInput === "string" && dateInput.includes("T")) {
      const [dPart, tPart] = dateInput.split("T");
      const [y, m, d] = dPart.split("-").map(Number);
      const [h, min] = (tPart || "00:00").split(":").map(Number);
      const dateObj = new Date(y, m - 1, d, h || 0, min || 0);
      year = dateObj.getFullYear();
      month = dateObj.getMonth();
      day = dateObj.getDate();
      dayOfWeek = dateObj.getDay();
      hours = dateObj.getHours();
      minutes = dateObj.getMinutes();
    } else {
      const dateObj = new Date(dateInput);
      if (!isNaN(dateObj.getTime())) {
        year = dateObj.getFullYear();
        month = dateObj.getMonth();
        day = dateObj.getDate();
        dayOfWeek = dateObj.getDay();
        hours = dateObj.getHours();
        minutes = dateObj.getMinutes();
      }
    }

    const daysEs = ["DOMINGO", "LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES", "SÁBADO"];
    const daysEn = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

    const monthsEs = ["ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO", "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"];
    const monthsEn = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];

    const ampm = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    const displayMins = minutes < 10 ? `0${minutes}` : String(minutes);
    const timeStr = displayMins === "00" ? `${displayHours}:00 ${ampm}` : `${displayHours}:${displayMins} ${ampm}`;

    const isEn = lang === "en";

    return {
      formalText: isEn
        ? `${daysEn[dayOfWeek]}, ${monthsEn[month]} ${day}, ${year}`
        : `${daysEs[dayOfWeek]} ${day} DE ${monthsEs[month]}, ${year}`,
      mes: isEn ? monthsEn[month] : monthsEs[month],
      horaPlaca: `A LAS ${timeStr}`,
      horaPlacaEn: `AT ${timeStr}`,
      diaSemana: isEn ? daysEn[dayOfWeek] : daysEs[dayOfWeek],
      diaNumero: String(day),
      anio: String(year),
    };
  };

  // Helper para calcular la frase fija RSVP bilingüe según días de anticipación
  const computeRsvpPhrases = (eventDateInput: string | Date, dias: number) => {
    let year = 2026, month = 9, day = 24;
    if (typeof eventDateInput === "string" && eventDateInput.includes("T")) {
      const [dPart] = eventDateInput.split("T");
      const [y, m, d] = dPart.split("-").map(Number);
      const dObj = new Date(y, m - 1, d);
      year = dObj.getFullYear();
      month = dObj.getMonth();
      day = dObj.getDate();
    } else {
      const dObj = new Date(eventDateInput);
      if (!isNaN(dObj.getTime())) {
        year = dObj.getFullYear();
        month = dObj.getMonth();
        day = dObj.getDate();
      }
    }

    const eventTime = new Date(year, month, day).getTime();
    const deadlineDate = new Date(eventTime - dias * 24 * 60 * 60 * 1000);
    const deadlineDay = deadlineDate.getDate();

    const rawMonthEs = deadlineDate.toLocaleDateString("es-ES", { month: "long" });
    const rawMonthEn = deadlineDate.toLocaleDateString("en-US", { month: "long" });
    const monthEs = rawMonthEs.charAt(0).toUpperCase() + rawMonthEs.slice(1);
    const monthEn = rawMonthEn.charAt(0).toUpperCase() + rawMonthEn.slice(1);
    const deadlineYear = deadlineDate.getFullYear();

    return {
      deadlineDay,
      deadlineYear,
      monthEs,
      monthEn,
      fechaDestacadaEs: `${deadlineDay} de ${monthEs}, ${deadlineYear}`,
      fechaDestacadaEn: `${monthEn} ${deadlineDay}, ${deadlineYear}`,
      fraseEs: `Favor de confirmar antes del ${deadlineDay} de ${monthEs}`,
      fraseEn: `Please confirm before ${monthEn} ${deadlineDay}`,
      fechaLimiteRsvp: `${deadlineDay} de ${monthEs.toLowerCase()}`,
      // Hallazgo 5: la fecha límite real como ISO (el texto va en rsvpFechaLimite)
      fechaLimiteIso: deadlineDate.toISOString(),
    };
  };

  // Estado de carga para traducciones automáticas individuales o globales
  const [translatingField, setTranslatingField] = useState<string | null>(null);

  // Helper para traducir textos usando el endpoint con OpenAI gpt-4o-mini
  const translateTextWithAI = async (text: string, targetLang: "en" | "es" = "en"): Promise<string> => {
    if (!text || !text.trim()) return "";
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, targetLang }),
      });
      const data = await res.json();
      if (data.success && data.translatedText) {
        return data.translatedText;
      }
      return "";
    } catch (err) {
      console.error("Error al traducir texto:", err);
      return "";
    }
  };

  // Helper para sugerir traducción rápida de hitos clásicos de quinceañera/boda
  const translateItinerarioTitle = (text: string): string => {
    if (!text) return "";
    const lower = text.toLowerCase().trim();
    if (lower.includes("ceremonia") || lower.includes("iglesia") || lower.includes("misa")) {
      if (lower.includes("san josé") || lower.includes("san jose")) {
        return "Religious Ceremony at St. Joseph the Worker Church";
      }
      return "Religious Ceremony";
    }
    if (lower.includes("llegada") && lower.includes("invitados")) return "Guest Arrival";
    if (lower.includes("llegada") && lower.includes("salón")) return "Arrival at Banquet Hall";
    if (lower.includes("llegada") && lower.includes("carruaje")) return "Carriage Arrival";
    if (lower.includes("cena") && lower.includes("brindis")) return "Dinner & Toast";
    if (lower.includes("cena") || lower.includes("comida")) return "Dinner Service";
    if (lower.includes("vals") && (lower.includes("fiesta") || lower.includes("baile"))) return "Waltz & Celebration";
    if (lower.includes("vals") && lower.includes("padre")) return "Father & Daughter Waltz";
    if (lower.includes("vals")) return "The Waltz";
    if (lower.includes("padrinos")) return "Court of Honor Presentation";
    if (lower.includes("bailar") || lower.includes("baile") || lower.includes("fiesta")) return "Party Time & Open Dance";
    if (lower.includes("pastel")) return "Cake Cutting";
    return text;
  };

  // Traducir un hito del itinerario individualmente (IA con fallback)
  const handleTranslateItinerarioItem = async (idx: number) => {
    const items = [...((formData.itinerarioJson as any[]) || [])];
    const item = items[idx];
    if (!item?.titulo) return;

    setTranslatingField(`itinerario-${idx}`);
    try {
      const aiResult = await translateTextWithAI(item.titulo, "en");
      const finalTranslation = aiResult || translateItinerarioTitle(item.titulo);
      items[idx] = { ...items[idx], tituloEn: finalTranslation };
      updateField("itinerarioJson", items);
    } finally {
      setTranslatingField(null);
    }
  };

  // Traducir todos los hitos del itinerario en lote con IA
  const handleTranslateAllItinerario = async () => {
    const items = [...((formData.itinerarioJson as any[]) || [])];
    if (items.length === 0) return;

    setTranslatingField("itinerario-all");
    try {
      const updated = await Promise.all(
        items.map(async (item) => {
          if (!item.titulo) return item;
          const aiResult = await translateTextWithAI(item.titulo, "en");
          return {
            ...item,
            tituloEn: aiResult || translateItinerarioTitle(item.titulo),
          };
        })
      );
      updateField("itinerarioJson", updated);
    } finally {
      setTranslatingField(null);
    }
  };

  // Manejar cambio en los días de anticipación RSVP
  const handleRsvpDiasChange = (dias: number) => {
    const val = Math.max(1, Math.min(90, dias || 1));
    const rsvpCalc = computeRsvpPhrases(formData.fechaEvento, val);
    setFormData((prev) => ({
      ...prev,
      rsvpDiasAntes: val,
      fechaLimiteRsvp: rsvpCalc.fechaLimiteIso,
      // Si el usuario escribió la frase a mano en la sección RSVP, no sobreescribirla.
      ...(rsvpFraseManual ? {} : { rsvpFechaLimite: rsvpCalc.fraseEs }),
      ...(rsvpFraseManualEn ? {} : { rsvpFechaLimiteEn: rsvpCalc.fraseEn }),
    }));
  };

  // Manejar cambio de fecha con actualización automática de textos de presentación
  const handleDateChange = (newDateStr: string) => {
    const formatted = formatFormalDate(newDateStr, formData.idiomaDefault || "es");
    const dias = Number(formData.rsvpDiasAntes) || 15;
    const rsvpCalc = computeRsvpPhrases(newDateStr, dias);
    setFormData((prev) => ({
      ...prev,
      fechaEvento: newDateStr,
      fechaTextoPersonalizada: formatted.formalText,
      fechaPlacaMes: formatted.mes,
      fechaPlacaHora: formatted.horaPlaca,
      fechaPlacaHoraEn: formatted.horaPlacaEn,
      fechaLimiteRsvp: rsvpCalc.fechaLimiteIso,
      // Si el usuario escribió la frase a mano en la sección RSVP, no sobreescribirla.
      ...(rsvpFraseManual ? {} : { rsvpFechaLimite: rsvpCalc.fraseEs }),
      ...(rsvpFraseManualEn ? {} : { rsvpFechaLimiteEn: rsvpCalc.fraseEn }),
    }));
  };

  // Botón rápido para alternar formato entre Español e Inglés
  const applyDateFormat = (targetLang: "es" | "en") => {
    const formatted = formatFormalDate(formData.fechaEvento, targetLang);
    setFormData((prev) => ({
      ...prev,
      fechaTextoPersonalizada: formatted.formalText,
      fechaPlacaMes: formatted.mes,
      fechaPlacaHora: formatted.horaPlaca,
      fechaPlacaHoraEn: formatted.horaPlacaEn,
    }));
  };

  // Manejar cambio de idioma de la invitación
  const handleLanguageChange = (newLang: "es" | "en" | "bilingual") => {
    const targetDateLang = newLang === "en" ? "en" : "es";
    const formatted = formatFormalDate(formData.fechaEvento, targetDateLang);
    const dias = Number(formData.rsvpDiasAntes) || 15;
    const rsvpCalc = computeRsvpPhrases(formData.fechaEvento, dias);
    setFormData((prev) => ({
      ...prev,
      idiomaDefault: newLang,
      fechaTextoPersonalizada: formatted.formalText,
      fechaPlacaMes: formatted.mes,
      fechaPlacaHora: formatted.horaPlaca,
      fechaPlacaHoraEn: formatted.horaPlacaEn,
      subtitulo: newLang === "en" ? (prev.subtitulo === "Mis Quince Años" ? "My Quinceañera" : prev.subtitulo) : prev.subtitulo,
      countdownEncabezado: newLang === "en" ? "Counting down..." : "Faltan sólo...",
      // Si el usuario escribió la frase a mano en la sección RSVP, no sobreescribirla.
      ...(rsvpFraseManual ? {} : { rsvpFechaLimite: rsvpCalc.fraseEs }),
      ...(rsvpFraseManualEn ? {} : { rsvpFechaLimiteEn: rsvpCalc.fraseEn }),
    }));
  };

  // Cargar parámetros de URL si vienen desde el Dashboard o Stripe Checkout
  useEffect(() => {
    if (isEditMode) return;
    const plantillaUrl = searchParams.get("plantilla") as TemplateId | null;
    if (plantillaUrl && plantillaUrl in TEMPLATES) {
      handleSelectTemplate(plantillaUrl);
    }
    const nombreUrl = searchParams.get("nombre");
    if (nombreUrl) {
      updateField("titulo", nombreUrl);
      updateField(
        "slug",
        nombreUrl
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
      );
    }
    const tipoUrl = searchParams.get("tipo");
    if (tipoUrl) {
      updateField("tipoEvento", tipoUrl);
    }
    const telUrl = searchParams.get("telefono");
    if (telUrl) {
      updateField("telefonoWhatsappRsvp", telUrl);
    }
  }, [searchParams, isEditMode]);

  // Al seleccionar plantilla, se actualizan el estilo y los datos de demo/preview preservando datos del usuario
  const handleSelectTemplate = async (tempKey: TemplateId) => {
    setDamasRaw(null);
    setDamitasRaw(null);
    setPadrinosRaw(null);
    // La base es el data-template (templates-data + demo); la plantilla
    // editada en el admin (DB) gana sobre él; si la DB no responde, se usa
    // la base sin bloquear al usuario.
    const base = getDataTemplateBase(tempKey);
    let presetTop: any = { ...(base?.topLevel || {}) };
    let presetConfig: any = { ...(base?.configPlantilla || {}) };
    try {
      const res = await fetch(`/api/templates?estilo=${encodeURIComponent(tempKey)}`);
      if (res.ok) {
        const data = await res.json();
        if (data?.template) {
          const { id, slug, nombre, activo, orden, createdAt, updatedAt, configExtra, ...rest } = data.template;
          const dbPreset: any = { ...rest };
          if (dbPreset.categoria) {
            dbPreset.tipoEvento = dbPreset.categoria;
            delete dbPreset.categoria;
          }
          // Las claves de config van a configPlantilla, no a nivel superior:
          // los templates solo leen data.configPlantilla.
          const split = splitTemplatePayload(dbPreset);
          presetTop = { ...presetTop, ...split.topLevel };
          presetConfig = { ...presetConfig, ...split.configPlantilla };
          if ((data.template as any).configPlantilla) {
            presetConfig = { ...presetConfig, ...(data.template as any).configPlantilla };
          }
          // Por compatibilidad, si configExtra viniera aplanado, partirlo también.
          if (configExtra) {
            const splitExtra = splitTemplatePayload(configExtra);
            presetTop = { ...presetTop, ...splitExtra.topLevel };
            presetConfig = { ...presetConfig, ...splitExtra.configPlantilla };
          }
        }
      }
    } catch {}
    const preset: any = { ...presetTop, configPlantilla: presetConfig };
    if (base) {
      // El preset trae su frase de ejemplo: vuelve a ser automática.
      setRsvpFraseManual(false);
      setRsvpFraseManualEn(false);
      setFormData((prev) => {
        const isCustomName =
          isEditMode ||
          tituloEditado ||
          (prev.titulo ? !DEMO_TITLES.has(prev.titulo) : false);

        const formatted = formatFormalDate(
          prev.fechaEvento,
          (prev.idiomaDefault || preset.idiomaDefault || "es") as any
        );

        // Si el usuario subió fotos propias (carpeta clientes/ en S3), son suyas:
        // se conservan y la invitación ya no se renombra aunque el título
        // coincida con un nombre demo ("Sofía", "Isabella"...).
        const tieneFotosUsuario =
          !esFotoDePreset(prev.fotoPortadaUrl) ||
          !esFotoDePreset(prev.fotoInfanciaUrl) ||
          !esFotoDePreset(prev.fotoActualUrl) ||
          !esFotoDePreset(prev.fotoCierreUrl);

        // Si el usuario no ha puesto un nombre propio aún, adoptar completamente el preset
        if (!isCustomName) {
          return {
            ...prev,
            ...preset,
            estiloPlantilla: tempKey,
            titulo: tituloEditado || tieneFotosUsuario ? prev.titulo : preset.titulo,
            fechaEvento: prev.fechaEvento,
            fechaTextoPersonalizada: formatted.formalText || preset.fechaTextoPersonalizada || prev.fechaTextoPersonalizada,
            fechaPlacaMes: formatted.mes || preset.fechaPlacaMes || prev.fechaPlacaMes,
            fechaPlacaHora: formatted.horaPlaca || preset.fechaPlacaHora || prev.fechaPlacaHora,
            fechaPlacaHoraEn: formatted.horaPlacaEn || preset.fechaPlacaHoraEn || prev.fechaPlacaHoraEn,
            fotoPortadaUrl: esFotoDePreset(prev.fotoPortadaUrl) ? (preset.fotoPortadaUrl || prev.fotoPortadaUrl) : prev.fotoPortadaUrl,
            fotoInfanciaUrl: esFotoDePreset(prev.fotoInfanciaUrl) ? (preset.fotoInfanciaUrl || prev.fotoInfanciaUrl) : prev.fotoInfanciaUrl,
            fotoActualUrl: esFotoDePreset(prev.fotoActualUrl) ? (preset.fotoActualUrl || prev.fotoActualUrl) : prev.fotoActualUrl,
            fotoCierreUrl: esFotoDePreset(prev.fotoCierreUrl) ? (preset.fotoCierreUrl || prev.fotoCierreUrl) : prev.fotoCierreUrl,
          };
        }

        // Si ya tiene datos personalizados, mantenerlos y aplicar el estilo y multimedia del template
        return {
          ...preset,
          ...prev,
          estiloPlantilla: tempKey,
          titulo: prev.titulo,
          slug: prev.slug,
          fechaEvento: prev.fechaEvento,
          fechaTextoPersonalizada: formatted.formalText || prev.fechaTextoPersonalizada,
          fechaPlacaMes: formatted.mes || prev.fechaPlacaMes,
          fechaPlacaHora: formatted.horaPlaca || prev.fechaPlacaHora,
          fechaPlacaHoraEn: formatted.horaPlacaEn || prev.fechaPlacaHoraEn,
          fotoPortadaUrl: esFotoDePreset(prev.fotoPortadaUrl) ? (preset.fotoPortadaUrl || prev.fotoPortadaUrl) : prev.fotoPortadaUrl,
          // Hallazgo 12: mismo criterio que la portada para las demás fotos —
          // foto de plantilla/stock se reemplaza por la del preset nuevo; subida S3 del usuario se conserva
          fotoInfanciaUrl: esFotoDePreset(prev.fotoInfanciaUrl) ? (preset.fotoInfanciaUrl || prev.fotoInfanciaUrl) : prev.fotoInfanciaUrl,
          fotoActualUrl: esFotoDePreset(prev.fotoActualUrl) ? (preset.fotoActualUrl || prev.fotoActualUrl) : prev.fotoActualUrl,
          fotoCierreUrl: esFotoDePreset(prev.fotoCierreUrl) ? (preset.fotoCierreUrl || prev.fotoCierreUrl) : prev.fotoCierreUrl,
          musicaUrl: preset.musicaUrl || prev.musicaUrl,
          musicaTitulo: preset.musicaTitulo || prev.musicaTitulo,
          dressCodeTitulo: preset.dressCodeTitulo || prev.dressCodeTitulo,
          dressCodeNota: preset.dressCodeNota || prev.dressCodeNota,
          // Al cambiar de plantilla manda la config de la plantilla nueva;
          // las claves que el preset no define se conservan.
          configPlantilla: { ...(prev.configPlantilla || {}), ...presetConfig },
        };
      });
    } else {
      updateField("estiloPlantilla", tempKey);
    }
  };

  // Subida a AWS S3 con Presigned URL respetando la estructura del bucket:
  // - Templates: templates/<nombre-template>/
  // - Clientes invitaciones: clientes/invitaciones/<slug-o-id>/
  // - Clientes invitados: clientes/subidas-invitados/<slug-o-id>/
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field:
      | "fotoPortadaUrl"
      | "fotoInfanciaUrl"
      | "fotoActualUrl"
      | "musicaUrl"
      | "fotoCierreUrl"
      | "fotoZapato1Url"
      | "fotoZapato2Url"
      | "ogImagenUrl"
      | "corteFotoDamas"
      | "corteFotoChambelanes"
      | "fotoFondoSobre"
      | "musicaFondoImagen"
      | "dedicatoriaFondoImagen"
      | "historiaFondoImagen"
      | "countdownFondoImagen"
      | "itinerarioFondoImagen"
      | "corteFondoImagen"
      | "detailsFondoImagen"
      | "rsvpFondoImagen"
      | `hitoFoto_${number}`,
    mediaType: "images" | "audio" = "images"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Guardar el input: al final se limpia para poder volver a elegir el
    // MISMO archivo (si no, el navegador no dispara onChange y "no pasa nada").
    const inputEl = e.target;

    setUploadingS3(true);
    setUploadingField(field);
    setUploadEstado(null);
    setErrorMsg(null);

    try {
      // Determinar si es audio y resolver el contentType exacto
      const isAudio = mediaType === "audio" || field === "musicaUrl";
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      let resolvedType = file.type;
      if (!resolvedType || resolvedType === "application/octet-stream") {
        if (["mp3"].includes(ext)) resolvedType = "audio/mpeg";
        else if (["wav"].includes(ext)) resolvedType = "audio/wav";
        else if (["m4a"].includes(ext)) resolvedType = "audio/m4a";
        else if (["ogg"].includes(ext)) resolvedType = "audio/ogg";
        else if (["jpg", "jpeg"].includes(ext)) resolvedType = "image/jpeg";
        else if (["png"].includes(ext)) resolvedType = "image/png";
        else if (["webp"].includes(ext)) resolvedType = "image/webp";
        else resolvedType = isAudio ? "audio/mpeg" : "image/jpeg";
      }

      // Optimizar imágenes en el cliente antes de subir (peso): WebP, máx.
      // 1600 px la portada / 1200 px el resto, calidad 82. Si no achica el
      // archivo (o falla), se sube el original intacto.
      let uploadFile: File = file;
      let uploadName = file.name;
      let uploadType = resolvedType;
      if (!isAudio && (resolvedType.startsWith("image/") || ["jpg", "jpeg", "png", "webp"].includes(ext))) {
        const optimized = await optimizarImagen(file, field === "fotoPortadaUrl" ? 1600 : 1200);
        if (optimized && optimized.blob.size < file.size) {
          uploadFile = new File([optimized.blob], optimized.name, { type: "image/webp" });
          uploadName = optimized.name;
          uploadType = "image/webp";
        }
      }

      // Carpeta estructurada dentro del bucket luminavite-storage
      const subFolder = isAudio ? "audio" : "images";
      const clientFolder = `clientes/invitaciones/${formData.slug || "general"}/${subFolder}`;

      // 1. Pedir presigned URL a la API. Si ESTE fetch falla con
      // "Failed to fetch", el pedido ni siquiera llegó al servidor (red o
      // reinicio); si el servidor responde con error, el mensaje es legible.
      let data: any;
      try {
        const res = await fetch("/api/s3/presigned-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename: uploadName,
            contentType: uploadType,
            folder: clientFolder,
            fileSize: uploadFile.size,
          }),
        });
        data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Error al generar URL para S3");
        }
      } catch (err: any) {
        throw new Error(`Falló pidiendo la URL de subida al servidor: ${err.message || "Error de red"}`);
      }

      // 2. Subir binario directo a S3 usando PUT con el Content-Type firmado.
      // Si ESTE fetch falla con "Failed to fetch", el navegador bloqueó el
      // PUT (CSP connect-src, CORS del storage o destino no alcanzable).
      let destino = "";
      try {
        destino = new URL(data.uploadUrl).hostname;
      } catch {}
      try {
        const uploadRes = await fetch(data.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": uploadType },
          body: uploadFile,
        });
        if (!uploadRes.ok) {
          throw new Error("Falló la subida a S3. Verifica permisos de tu bucket CORS/ACL.");
        }
      } catch (err: any) {
        if (err.message === "Failed to fetch") {
          throw new Error(
            `El navegador bloqueó la subida a S3 (destino: ${destino || "desconocido"}). Revisa la política de seguridad del sitio (CSP connect-src) o el CORS del storage.`
          );
        }
        throw err;
      }

      // 3. Guardar URL final del archivo en el estado
      if (field === "corteFotoDamas" || field === "corteFotoChambelanes") {
        // Fotos de la corte (Gatsby 20's): viven dentro de corteHonorJson,
        // no como campo de nivel superior (sin columna nueva en la DB).
        const key = field === "corteFotoDamas" ? "fotoDamasUrl" : "fotoChambelanesUrl";
        setFormData((prev: any) => ({
          ...prev,
          corteHonorJson: { ...(prev.corteHonorJson || {}), [key]: data.fileUrl },
        }));
      } else if (field === "fotoFondoSobre" || field.endsWith("FondoImagen")) {
        // Foto de fondo del sobre cerrado y fondos de sección (Elegant Rose):
        // viven en configPlantilla, sin columna nueva en la DB.
        setFormData((prev: any) => ({
          ...prev,
          configPlantilla: { ...(prev.configPlantilla || {}), [field]: data.fileUrl },
        }));
      } else if (typeof field === "string" && field.startsWith("hitoFoto_")) {
        // Foto de un hito de Growing Up (Elegant Rose): vive en
        // configPlantilla.hitosVida[idx].fotoUrl. Si aún no hay hitos
        // guardados, se materializan los 5 por defecto del template.
        const idx = Number(field.slice("hitoFoto_".length));
        setFormData((prev: any) => {
          const guardados = (prev.configPlantilla?.hitosVida as any[]) || [];
          const base =
            guardados.length > 0
              ? [...guardados]
              : ELEGANT_ROSE_HITOS_DEFAULTS.map((d) => ({
                  anio: d.fecha,
                  titulo: d.tituloEs,
                  tituloEn: d.tituloEn,
                  texto: d.textoEs,
                  textoEn: d.textoEn,
                  fotoUrl: d.foto,
                }));
          while (base.length <= idx) {
            base.push({ anio: "", titulo: "", texto: "", fotoUrl: "" });
          }
          base[idx] = { ...base[idx], fotoUrl: data.fileUrl };
          return {
            ...prev,
            configPlantilla: { ...(prev.configPlantilla || {}), hitosVida: base },
          };
        });
      } else {
        // Aquí solo llegan los campos top-level (fotoFondoSobre e
        // hitoFoto_N ya se atendieron arriba); el cast es seguro.
        updateField(field as keyof InvitationData, data.fileUrl);
      }
      // Si es audio y aún no hay título, usar el nombre del archivo (sin extensión)
      if (field === "musicaUrl") {
        setFormData((prev: any) => {
          if (prev.musicaTitulo) return prev;
          return { ...prev, musicaTitulo: uploadFile.name.replace(/\.[^/.]+$/, "") };
        });
      }
      setUploadEstado({ field, estado: "ok" });
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Error al subir archivo a S3");
      setUploadEstado({ field, estado: "error", mensaje: err.message || "Error al subir archivo a S3" });
    } finally {
      setUploadingS3(false);
      setUploadingField(null);
      if (inputEl) inputEl.value = "";
    }
  };

  // Modal de éxito tras publicar o guardar cambios
  const [createdLinks, setCreatedLinks] = useState<{
    publicUrl: string;
    magicLink: string;
    shortLink: string;
    titulo: string;
  } | null>(null);
  const [copiedPublic, setCopiedPublic] = useState(false);
  const [copiedMagic, setCopiedMagic] = useState(false);
  const [copiedShort, setCopiedShort] = useState(false);

  // Cargar datos del evento si estamos en modo edición (?editar=slug o ?slug=slug)
  useEffect(() => {
    if (!editSlug) return;
    setIsLoadingEdit(true);
    fetch(`/api/eventos?slug=${encodeURIComponent(editSlug)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.evento) {
          const ev = data.evento;
          const parsedConfig =
            typeof ev.configPlantilla === "string"
              ? JSON.parse(ev.configPlantilla || "{}")
              : { ...(ev.configPlantilla || {}) };

          if (!parsedConfig.cambioZapatillas && (ev.fotoZapato1Url || ev.fotoZapato2Url)) {
            parsedConfig.cambioZapatillas = {
              fotoZapato1Url: ev.fotoZapato1Url || "",
              fotoZapato2Url: ev.fotoZapato2Url || "",
            };
          }

          // Plan manual (tipoPlan) manda sobre el de la orden; el de la
          // orden se guarda aparte solo para mostrarlo en el selector.
          const planOrden = ev.ordenesCompra?.[0]?.paqueteId || null;

          // Hallazgo 7: el input datetime-local trabaja en hora LOCAL del navegador;
          // construir su valor con componentes locales (toISOString es UTC y corre la hora)
          const feDate = ev.fechaEvento ? new Date(ev.fechaEvento) : null;
          const fechaEventoLocal =
            feDate && !isNaN(feDate.getTime())
              ? `${feDate.getFullYear()}-${String(feDate.getMonth() + 1).padStart(2, "0")}-${String(feDate.getDate()).padStart(2, "0")}T${String(feDate.getHours()).padStart(2, "0")}:${String(feDate.getMinutes()).padStart(2, "0")}`
              : null;

          setFormData((prev) => ({
            ...prev,
            ...ev,
            tipoPlan: ev.tipoPlan || "",
            planOrden,
            configPlantilla: parsedConfig,
            fechaEvento: fechaEventoLocal ?? prev.fechaEvento,
          }));
          // Si la frase guardada no es la automática de su fecha/días, el
          // usuario la escribió a mano: que un cambio de fecha no la borre.
          const autoFrase = computeRsvpPhrases(ev.fechaEvento, Number(ev.rsvpDiasAntes) || 15);
          const fraseGuardada = (ev.rsvpFechaLimite || "").trim();
          setRsvpFraseManual(
            fraseGuardada !== "" && fraseGuardada !== autoFrase.fraseEs && fraseGuardada !== autoFrase.fraseEn
          );
          const fraseGuardadaEn = (ev.rsvpFechaLimiteEn || "").trim();
          setRsvpFraseManualEn(
            fraseGuardadaEn !== "" && fraseGuardadaEn !== autoFrase.fraseEn
          );
        }
      })
      .catch((err) => {
        console.error("Error al cargar evento para edición:", err);
        setErrorMsg("No se pudieron cargar los datos del evento para editar.");
      })
      .finally(() => setIsLoadingEdit(false));
  }, [editSlug]);

  // Orden Abraham 2026-10-30: el Corte y el Itinerario YA NO bloquean el guardado.
  // Lo único que bloquea en modo crear es el enlace (slug): si sigue siendo el
  // de ejemplo ("mi-celebracion") o está vacío, se marca en rojo y no se publica.
  const isDemoSlug = () =>
    !formData.slug || formData.slug === DEMO_INITIAL_VALUES.slug;

  // Guardar en la base de datos (POST para crear, PUT para actualizar)
  const handleSave = async () => {
    // Orden Abraham 2026-10-30: en modo crear, lo único que bloquea es el enlace.
    // Corte e Itinerario ya no bloquean: se guardan tal como estén.
    setSlugError(false);
    if (!effectiveEditMode && isDemoSlug()) {
      setSlugError(true);
      setEditorMode("settings");
      setErrorMsg("⚠️ Cambia el enlace: todavía es el de ejemplo (mi-celebracion). Pon el enlace real de la invitación y vuelve a guardar.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setIsSaving(true);
    setErrorMsg(null);

    try {
      // Hallazgo 7: el valor del input datetime-local es hora LOCAL del navegador → ISO real
      const fechaEventoIso = formData.fechaEvento
        ? new Date(formData.fechaEvento).toISOString()
        : formData.fechaEvento;

      // Hallazgo 5: fechaLimiteRsvp viaja como ISO real (fechaEvento − rsvpDiasAntes);
      // el texto de la frase va en rsvpFechaLimite
      const rsvpCalc = computeRsvpPhrases(formData.fechaEvento, Number(formData.rsvpDiasAntes) || 15);
      const limiteParsed = formData.fechaLimiteRsvp ? new Date(formData.fechaLimiteRsvp) : null;
      const payload = {
        ...formData,
        fechaEvento: fechaEventoIso,
        fechaLimiteRsvp:
          limiteParsed && !isNaN(limiteParsed.getTime())
            ? limiteParsed.toISOString()
            : rsvpCalc.fechaLimiteIso,
        // Frase manual (escrita en la sección RSVP) se respeta; si no, se
        // recalcula siempre desde fecha + días para no guardar una vieja.
        rsvpFechaLimite: rsvpFraseManual
          ? formData.rsvpFechaLimite || rsvpCalc.fraseEs
          : rsvpCalc.fraseEs,
        rsvpFechaLimiteEn: rsvpFraseManualEn
          ? formData.rsvpFechaLimiteEn || rsvpCalc.fraseEn
          : rsvpCalc.fraseEn,
      };

      // En modo crear, un slug existente BLOQUEA: nunca se pisa en silencio
      // la invitación en vivo de otro cliente con un PUT.
      let method = effectiveEditMode ? "PUT" : "POST";
      if (!effectiveEditMode && formData.slug) {
        try {
          const checkRes = await fetch(`/api/eventos?slug=${encodeURIComponent(formData.slug)}`);
          if (checkRes.ok) {
            const checkData = await checkRes.json();
            if (checkData.evento) {
              setSlugError(true);
              setEditorMode("settings");
              setErrorMsg("⚠️ Ya existe una invitación con este enlace (/" + formData.slug + "). Elige otro enlace para no sobrescribirla.");
              window.scrollTo({ top: 0, behavior: "smooth" });
              setIsSaving(false);
              return;
            }
          }
        } catch {}
      }

      const res = await fetch("/api/eventos", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "No se pudo guardar la invitación.");
      }

      if (isEditMode) {
        setSaveSuccessMsg("¡Cambios guardados con éxito en la invitación!");
        setTimeout(() => setSaveSuccessMsg(null), 4000);
      } else {
        let origin = typeof window !== "undefined" ? window.location.origin : "";
        if (typeof window !== "undefined" && window.location.host.startsWith("admin.")) {
          const publicHost = window.location.host.replace(/^admin\./, "");
          origin = `${window.location.protocol}//${publicHost}`;
        }
        const panelKey = result.evento?.panelToken || result.panelToken || "";
        const shortCode = result.evento?.panelShortCode || "";
        setCreatedLinks({
          publicUrl: `${origin}/${formData.slug}`,
          magicLink: `${origin}/${formData.slug}/panel?key=${panelKey}`,
          shortLink: shortCode ? `${origin}/m/${shortCode}` : "",
          titulo: formData.titulo,
        });
        // Al crear con éxito, el editor pasa a modo edición en esta misma sesión:
        // el siguiente Guardar usa PUT y ya no choca con el bloqueo de slug existente.
        // También se deja la URL en ?editar=slug para que un recargo siga en modo edición.
        setExistingEventMode(true);
        try {
          window.history.replaceState(null, "", `/eventos/nuevo?editar=${encodeURIComponent(formData.slug)}`);
        } catch {}
      }
      setIsSaving(false);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Error al guardar el evento.");
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800">
      {/* Barra superior del Dashboard */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-30 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="p-2 hover:bg-stone-100 rounded-xl transition text-stone-600"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-base font-bold text-stone-900 flex items-center gap-2">
              {effectiveEditMode ? (
                <>
                  <span className="text-amber-600">✏️</span>
                  <span>Editar Invitación: {formData.titulo}</span>
                </>
              ) : (
                "Crear Invitación Digital"
              )}
            </h1>
            <p className="text-xs text-stone-500">
              {editorMode === "sections"
                ? `Diseño y Secciones Modulares • clickandlove.app/${formData.slug}`
                : `Ajustes del Evento • clickandlove.app/${formData.slug}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Plan contratado (visible siempre en modo edición) */}
          {effectiveEditMode && (
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF6F0] text-[#7A002A] rounded-xl text-xs font-semibold border border-[#E8D9B8]"
              title={
                planInfo(formData.tipoPlan || formData.planOrden)?.notificaciones ||
                "Sin orden registrada: las notificaciones se comportan como Express (sin SMS al invitado)."
              }
            >
              <span className="hidden md:inline text-stone-500 font-normal">Plan:</span>
              <span className="font-bold">
                {planInfo(formData.tipoPlan || formData.planOrden)
                  ? `${planInfo(formData.tipoPlan || formData.planOrden)!.nombre} ${planInfo(formData.tipoPlan || formData.planOrden)!.precio}`
                  : "Sin plan"}
              </span>
              {planInfo(formData.tipoPlan || formData.planOrden)?.sms && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                  SMS
                </span>
              )}
            </span>
          )}
          {/* Selector y botón interactivo para cambiar plantilla */}
          <button
            type="button"
            onClick={openTemplateGrid}
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-white hover:bg-stone-50 text-[#7A002A] rounded-xl text-xs font-semibold border border-stone-200 transition shadow-2xs cursor-pointer"
            title="Cambiar la plantilla visual de la invitación"
          >
            <Palette className="w-3.5 h-3.5 text-[#7A002A]" />
            <span className="hidden md:inline text-stone-500 font-normal">Plantilla:</span>
            <span className="font-bold max-w-[120px] sm:max-w-[180px] truncate">
              {TEMPLATES[formData.estiloPlantilla as TemplateId]?.name?.split("(")[0]?.trim() || formData.estiloPlantilla}
            </span>
            <span className="text-[10px] text-[#7A002A] underline font-bold">Cambiar</span>
          </button>

          {/* Botón ver en vivo si existe slug */}
          {formData.slug && (
            <a
              href={`https://clickandlove.app/${formData.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-stone-50 text-[#7A002A] rounded-xl text-xs font-semibold border border-stone-200 transition"
            >
              <Eye className="w-4 h-4" />
              <span>Ver en Vivo</span>
            </a>
          )}

          {/* Botón ver preview en móvil */}
          <button
            type="button"
            onClick={() => setShowMobilePreview(!showMobilePreview)}
            className="lg:hidden flex items-center gap-1.5 px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-medium"
          >
            <Eye className="w-4 h-4" />
            {showMobilePreview ? "Ocultar Vista" : "Previsualizar"}
          </button>

          {/* Botón GUARDAR CAMBIOS siempre disponible y prominente */}
          <button
            type="button"
            disabled={isSaving || isLoadingEdit}
            onClick={handleSave}
            className="flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-md transition disabled:opacity-50 cursor-pointer"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            <span>{isSaving ? "Guardando..." : effectiveEditMode ? "Guardar Cambios" : "Publicar Invitación"}</span>
          </button>
        </div>
      </header>

      {/* Alerta de éxito al guardar cambios */}
      {saveSuccessMsg && (
        <div className="max-w-7xl xl:max-w-[1720px] 2xl:max-w-[1920px] mx-auto px-6 mt-4">
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex justify-between items-center shadow-sm">
            <span>✅ {saveSuccessMsg}</span>
            <button
              onClick={() => setSaveSuccessMsg(null)}
              className="font-bold ml-2 text-emerald-600 hover:text-emerald-800"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Alerta de error si ocurre */}
      {errorMsg && (
        <div className="max-w-7xl xl:max-w-[1720px] 2xl:max-w-[1920px] mx-auto px-6 mt-4">
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex justify-between items-center">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="font-bold ml-2">
              ×
            </button>
          </div>
        </div>
      )}

      {/* Hallazgo 15: aviso permanente en modo crear — el formulario parte de datos de ejemplo */}
      {!effectiveEditMode && (
        <div className="max-w-7xl xl:max-w-[1720px] 2xl:max-w-[1920px] mx-auto px-6 mt-4">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs font-medium shadow-sm">
            📝 Estás partiendo de datos de ejemplo: cambia el nombre, el enlace, el teléfono y el salón por los datos reales de tu evento antes de publicar.
          </div>
        </div>
      )}

      {/* Selector de plantillas en la misma página (sin popup): tarjetas grandes,
          nombre siempre visible debajo de la foto. Al elegir, se aplica y se cierra. */}
      <div id="selector-plantilla" className="max-w-7xl xl:max-w-[1720px] 2xl:max-w-[1920px] mx-auto px-4 sm:px-6 mt-6 scroll-mt-24">
        <TemplatePickerGrid
          currentTemplateId={formData.estiloPlantilla || "QUINCE_ROSADO"}
          onSelectTemplate={(newId) => {
            handleSelectTemplate(newId);
            setShowTemplateGrid(false);
          }}
          expanded={showTemplateGrid}
          onToggleExpanded={() => setShowTemplateGrid((v) => !v)}
        />
      </div>

      {/* Contenedor principal: Formulario a la izquierda + Live Phone Simulator a la derecha */}
      <div className="max-w-7xl xl:max-w-[1720px] 2xl:max-w-[1920px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Formulario Wizard / Organizador Modular (7 Columnas en escritorio) */}
        <div className={`lg:col-span-7 xl:col-span-8 ${showMobilePreview ? "hidden lg:block" : "block"}`}>
          {/* Selector de Pestañas Unificado: Diseño y Secciones vs Ajustes del Evento */}
          <div className="flex items-center justify-between bg-white p-1 rounded-2xl border border-stone-200 shadow-xs mb-6">
            <button
              type="button"
              onClick={() => setEditorMode("sections")}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                editorMode === "sections"
                  ? "bg-[#7A002A] text-white shadow-xs"
                  : "text-stone-600 hover:text-stone-900 hover:bg-stone-50"
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>🎨 Diseño y Secciones</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorMode("settings")}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                editorMode === "settings"
                  ? "bg-[#7A002A] text-white shadow-xs"
                  : "text-stone-600 hover:text-stone-900 hover:bg-stone-50"
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>⚙️ Ajustes del Evento</span>
            </button>
          </div>

          {editorMode === "sections" ? (
            <>
            <TemplateSectionBuilder
              formData={formData}
              updateField={updateField}
              setFormData={setFormData}
              activeSection={activeSection}
              onActiveSectionChange={setActiveSection}
              handleFileUpload={handleFileUpload}
              uploadingS3={uploadingS3}
              uploadingField={uploadingField}
              uploadEstado={uploadEstado}
              formatFormalDate={formatFormalDate}
              computeRsvpPhrases={computeRsvpPhrases}
              onDateChange={handleDateChange}
              onOpenTemplatePicker={openTemplateGrid}
            />
            {/* Configuración exclusiva de la plantilla (campos en configPlantilla) */}
            <div className="mt-4">
              <TemplateConfigDispatcher
                estiloPlantilla={formData.estiloPlantilla}
                value={formData.configPlantilla || {}}
                onChange={(c) => updateField("configPlantilla", c)}
                slug={formData.slug}
              />
            </div>
            </>
          ) : (
            <EventSettingsConfig
              formData={formData}
              updateField={updateField}
              setFormData={setFormData}
              handleFileUpload={handleFileUpload}
              uploadingS3={uploadingS3}
              uploadingField={uploadingField}
              uploadEstado={uploadEstado}
              computeRsvpPhrases={computeRsvpPhrases}
              handleRsvpDiasChange={handleRsvpDiasChange}
              isEditMode={effectiveEditMode}
              slugError={slugError}
              handleSave={handleSave}
              isSaving={isSaving}
              onSelectTemplate={handleSelectTemplate}
              onOpenTemplatePicker={openTemplateGrid}
            />
          )}
      </div>

        {/* Live Simulator en Tiempo Real (5 Columnas en escritorio) */}
        <div className={`lg:col-span-5 xl:col-span-4 ${showMobilePreview ? "block" : "hidden lg:block"}`}>
          {showMobilePreview && (
            <button
              type="button"
              onClick={() => setShowMobilePreview(false)}
              className="lg:hidden fixed bottom-5 right-5 z-50 px-5 py-3 bg-[#7A002A] text-white rounded-full text-sm font-bold shadow-2xl"
            >
              ✏️ Volver a editar
            </button>
          )}
          <div className="sticky top-24">
            <MobileSimulator data={formData} activeSection={activeSection} />
          </div>
        </div>
      </div>

      {/* Modal de Éxito con las Dos URLs Generadas Automáticamente */}
      {createdLinks && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCreatedLinks(null);
          }}
        >
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative animate-in fade-in zoom-in-95 duration-200">
            {/* Botón de cerrar (X) en la esquina superior derecha */}
            <button
              type="button"
              onClick={() => setCreatedLinks(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition"
              aria-label="Cerrar modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1.5 pr-6">
              <span className="text-3xl block">🎉</span>
              <h3 className="text-lg font-bold text-stone-900">
                {isEditMode ? "¡Invitación Actualizada Exitosamente!" : "¡Invitación Publicada Exitosamente!"}
              </h3>
              <p className="text-xs text-stone-500">
                {isEditMode
                  ? "Los cambios ya están reflejados en tu invitación en vivo."
                  : "El sistema generó automáticamente las dos URLs únicas para tu evento."}
              </p>
            </div>

            <div className="space-y-4">
              {/* 1. URL PÚBLICA (Para los invitados) */}
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                    <Share2 className="w-3.5 h-3.5 text-[#5A3E44]" />
                    1. URL Pública (Para Invitados vía WhatsApp)
                  </span>
                  <span className="text-[10px] font-semibold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full border border-stone-200">
                    Sin login
                  </span>
                </div>
                <p className="text-[11px] text-stone-500">
                  Enlace que los invitados abren para ver la invitación con música, mapas y confirmar asistencia.
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={createdLinks.publicUrl}
                    className="flex-1 px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-mono text-stone-700 select-all"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(createdLinks.publicUrl);
                      setCopiedPublic(true);
                      setTimeout(() => setCopiedPublic(false), 2000);
                    }}
                    className="px-3.5 py-2 bg-stone-900 hover:bg-black text-white rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                  >
                    {copiedPublic ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedPublic ? "¡Copiado!" : "Copiar"}
                  </button>
                </div>
              </div>

              {/* 2. MAGIC LINK (Para la mamá / cliente) */}
              <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    2. Magic Link (Panel de la Mamá / Cliente)
                  </span>
                  <span className="text-[10px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300">
                    Monitoreo en vivo
                  </span>
                </div>
                <p className="text-[11px] text-amber-900/80">
                  Entrégale este link a la mamá. Ella podrá ver cuántos invitados han confirmado en tiempo real y descargar la lista en Excel sin crear cuentas ni contraseñas.
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={createdLinks.magicLink}
                    className="flex-1 px-3 py-2 bg-white border border-amber-200 rounded-xl text-xs font-mono text-amber-900 select-all"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(createdLinks.magicLink);
                      setCopiedMagic(true);
                      setTimeout(() => setCopiedMagic(false), 2000);
                    }}
                    className="px-3.5 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                  >
                    {copiedMagic ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedMagic ? "¡Copiado!" : "Copiar"}
                  </button>
                </div>
                {createdLinks.shortLink && (
                  <div className="mt-3 pt-3 border-t border-amber-200">
                    <p className="text-[11px] text-amber-900/80 mb-2">
                      <strong>Link corto (recomendado para la mamá):</strong> abre el mismo
                      panel, pero es corto y fácil de guardar o dictar. Si algún día hay que
                      cambiarlo, se regenera desde el Dashboard sin tocar la clave.
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={createdLinks.shortLink}
                        className="flex-1 px-3 py-2 bg-white border border-amber-200 rounded-xl text-xs font-mono text-amber-900 select-all"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(createdLinks.shortLink);
                          setCopiedShort(true);
                          setTimeout(() => setCopiedShort(false), 2000);
                        }}
                        className="px-3.5 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                      >
                        {copiedShort ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedShort ? "¡Copiado!" : "Copiar"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2">
              <Link
                href={createdLinks.publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:flex-1 py-2.5 text-center bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-semibold transition"
              >
                Abrir Invitación
              </Link>
              <Link
                href={createdLinks.magicLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:flex-1 py-2.5 text-center bg-[#2F5A84] hover:bg-[#203e5c] text-white rounded-xl text-xs font-semibold shadow-sm transition"
              >
                Abrir Panel Magic Link
              </Link>
              <button
                type="button"
                onClick={() => setCreatedLinks(null)}
                className="w-full sm:w-auto px-4 py-2.5 text-center bg-stone-200 hover:bg-stone-300 text-stone-700 rounded-xl text-xs font-semibold transition"
              >
                Seguir modificando
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function NuevoEventoPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
          <div className="p-6 bg-white rounded-2xl border border-stone-200 text-xs text-stone-500 flex items-center gap-2 shadow-sm">
            <span className="text-base animate-pulse">✨</span>
            <span>Cargando editor de invitación...</span>
          </div>
        </div>
      }
    >
      <NuevoEventoContent />
    </Suspense>
  );
}
