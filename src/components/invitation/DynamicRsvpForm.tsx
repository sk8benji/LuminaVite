"use client";

import React, { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import confetti from "canvas-confetti";
import {
  Search,
  CheckCircle2,
  XCircle,
  MapPin,
  Calendar,
  Send,
  Loader2,
  Users,
  ChevronRight,
  ArrowLeft,
  Sparkles,
  Phone,
} from "lucide-react";

export interface GuestSearchResult {
  id: string;
  name: string;
  max_pax: number;
  status: string;
}

interface DynamicRsvpFormProps {
  slug: string;
  eventTitle: string;
  eventDate?: string | Date;
  ceremoniaMapUrl?: string | null;
  recepcionMapUrl?: string | null;
  telefonoWhatsapp?: string | null;
  primaryColor?: string; // Dorado champán del tema de gala (#C8A97E)
  accentBgColor?: string;
  deadlineText?: string;
  deadlineTextEn?: string;
  // Títulos personalizables (sección RSVP del editor). "" = se oculta, sin definir = texto original.
  rsvpTitulo?: string | null;
  rsvpTituloEn?: string | null;
  rsvpSubtitulo?: string | null;
  rsvpSubtituloEn?: string | null;
  rsvpTelefonoTitulo?: string | null;
  rsvpTelefonoTituloEn?: string | null;
  // Texto del botón de confirmar (Sec. 4 RSVP del editor, configPlantilla).
  // Sin definir: "CONFIRM EARLY RSVP" / "CONFIRMAR ANTICIPADAMENTE".
  botonTexto?: string | null;
  botonTextoEn?: string | null;
  // Tema oscuro de gala (Elegant Rose, STDs, Gatsby, Gypsy). false = tema
  // claro original (Quince Rosado).
  temaOscuro?: boolean;
  lang?: "es" | "en";
  permiteSms?: boolean;
  tipoPlan?: string | null;
  modalidadRsvp?: "ESTRICTO" | "HIBRIDO" | "ABIERTO" | string;
  maxPasesPorInvitado?: number;
  permitirConfirmacionTelefono?: boolean;
  // Vista previa del editor del STD: muestra el formulario sin enviar nada
  // (sin búsqueda de invitado, sin confirmar ni registrar).
  preview?: boolean;
}

export default function DynamicRsvpForm({
  slug,
  eventTitle,
  eventDate,
  ceremoniaMapUrl,
  recepcionMapUrl,
  telefonoWhatsapp,
  primaryColor = "#C8A97E",
  accentBgColor = "bg-[#1E1C1D]",
  deadlineText = "Favor de confirmar antes de la fecha límite",
  deadlineTextEn = "Please confirm before the deadline",
  rsvpTitulo,
  rsvpTituloEn,
  rsvpSubtitulo,
  rsvpSubtituloEn,
  rsvpTelefonoTitulo,
  rsvpTelefonoTituloEn,
  botonTexto,
  botonTextoEn,
  temaOscuro = true,
  lang = "es",
  permiteSms,
  tipoPlan,
  modalidadRsvp = "HIBRIDO",
  maxPasesPorInvitado = 4,
  permitirConfirmacionTelefono = true,
  preview = false,
}: DynamicRsvpFormProps) {
  const isEn = lang === "en";
  // Blanco = se oculta (""), sin definir = título original de la plantilla.
  const tituloOculto = (isEn ? rsvpTituloEn : rsvpTitulo) === "";
  const subtituloOculto = (isEn ? rsvpSubtituloEn : rsvpSubtitulo) === "";
  const telefonoOculto = (isEn ? rsvpTelefonoTituloEn : rsvpTelefonoTitulo) === "";
  // Texto del botón de confirmar. "" o sin definir = texto por defecto.
  const textoBoton = isEn
    ? (botonTextoEn || "CONFIRM EARLY RSVP")
    : (botonTexto || "CONFIRMAR ANTICIPADAMENTE");
  // Tema de gala oscuro (por defecto) o claro original: la tarjeta oscura
  // lleva textos claros e inputs oscuros; la clara conserva sus colores.
  const c = temaOscuro
    ? {
        card: "rounded-2xl border-[#C8A97E]/30",
        label: "text-[#F5F0EB]/70",
        input:
          "bg-black/40 border-white/15 text-[#F5F0EB] placeholder-white/40 focus:ring-[#C8A97E]/60 focus:bg-black/50",
        title: "text-[#F5F0EB]",
        body: "text-white/60",
        muted: "text-white/40",
        helperTel: "text-white/50",
        divider: "border-white/10",
        dividerRose: "border-white/10",
        resultBtn:
          "border-white/15 bg-black/40 hover:bg-white/[0.07] hover:border-[#C8A97E]/50",
        resultName: "text-[#F5F0EB]",
        attendSub: "text-emerald-300/80",
        errorBox: "bg-red-500/10 border-red-400/30 text-red-200",
        errorSub: "text-red-300/80",
        ctaBox: "bg-white/[0.06] border-[#C8A97E]/30 text-[#F5F0EB]",
        goldBtn: "bg-[#C8A97E] hover:bg-[#B78472] text-[#1E1C1D]",
        goldBtnIcon: "text-[#1E1C1D]",
        yesSel: "bg-emerald-500/15 border-emerald-400/60 text-emerald-200",
        noSel: "bg-red-500/15 border-red-400/60 text-red-200",
        toggleOff: "bg-black/40 border-white/15 text-white/70 hover:bg-white/[0.07]",
        yesIcon: "text-emerald-400",
        noIcon: "text-red-400",
        counterBtn: "bg-black/40 border-white/15 text-[#F5F0EB]",
        check: "bg-emerald-500/15 border-emerald-400/40 text-emerald-400",
        attendBox: "bg-emerald-500/10 border-emerald-400/30 text-emerald-100",
        declineBox: "bg-black/40 border-white/15 text-white/70",
        linkBtn: "bg-black/40 hover:bg-white/[0.07] border-white/15 text-[#F5F0EB]",
        linkIcon: "text-[#C8A97E]",
        phonePill: "bg-white/[0.06] hover:bg-white/10 text-[#C8A97E] border-[#C8A97E]/30",
        phoneIcon: "text-[#C8A97E]",
        submitText: "text-[#1E1C1D]",
        backBtn: "text-white/50 hover:text-[#F5F0EB]",
        option: "bg-[#1E1C1D] text-[#F5F0EB]",
      }
    : {
        card: "rounded-3xl border-pink-200/80",
        label: "text-stone-600",
        input:
          "bg-stone-50 border-stone-200 text-stone-800 placeholder-stone-400 focus:ring-stone-400 focus:bg-white",
        title: "text-stone-900",
        body: "text-stone-500",
        muted: "text-stone-400",
        helperTel: "text-neutral-500",
        divider: "border-stone-100",
        dividerRose: "border-pink-100/90",
        resultBtn:
          "border-stone-200 bg-stone-50/80 hover:bg-stone-100 hover:border-stone-400",
        resultName: "text-stone-900 group-hover:text-black",
        attendSub: "text-emerald-600",
        errorBox: "bg-rose-50 border-rose-200 text-rose-700",
        errorSub: "text-rose-600",
        ctaBox: "bg-amber-50/80 border-amber-200 text-amber-950",
        goldBtn: "bg-stone-900 hover:bg-black text-white",
        goldBtnIcon: "text-amber-300",
        yesSel: "bg-emerald-50 border-emerald-500 text-emerald-800",
        noSel: "bg-rose-50 border-rose-400 text-rose-800",
        toggleOff: "bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100",
        yesIcon: "text-emerald-600",
        noIcon: "text-rose-500",
        counterBtn: "bg-stone-50 border-stone-200 text-stone-700",
        check: "bg-emerald-50 border-emerald-200 text-emerald-600",
        attendBox: "bg-emerald-50/90 border-emerald-200 text-emerald-900",
        declineBox: "bg-stone-50 border-stone-200 text-stone-600",
        linkBtn: "bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-800",
        linkIcon: "text-stone-600",
        phonePill: "bg-pink-50 hover:bg-pink-100/90 text-[#7A002A] border-pink-200/80",
        phoneIcon: "text-[#B74F5F]",
        submitText: "text-white",
        backBtn: "text-stone-500 hover:text-stone-800",
        option: "",
      };
  const isSmsEnabled = permiteSms ?? (!tipoPlan || !tipoPlan.toLowerCase().includes("basic"));
  const searchParams = useSearchParams();

  const formatDisplayPhone = (phone?: string | null) => {
    if (!phone) return "";
    const digits = phone.replace(/\D/g, "");
    if (digits.length === 11 && digits.startsWith("1")) {
      return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
    }
    if (digits.length === 10) {
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    }
    return phone;
  };

  const cleanDigits = (telefonoWhatsapp || "").replace(/\D/g, "");
  const dialPhone = cleanDigits
    ? cleanDigits.length === 10
      ? `+1${cleanDigits}`
      : cleanDigits.length === 11 && cleanDigits.startsWith("1")
      ? `+${cleanDigits}`
      : cleanDigits
    : "";
  const formattedPhone = formatDisplayPhone(telefonoWhatsapp);
  const directGuestId =
    searchParams?.get("inv") ||
    searchParams?.get("guest") ||
    searchParams?.get("guest_id") ||
    searchParams?.get("id");

  const activeMode = (modalidadRsvp || "HIBRIDO").toUpperCase();
  const isAbierto = activeMode === "ABIERTO";
  const isEstricto = activeMode === "ESTRICTO";
  const isHibrido = activeMode === "HIBRIDO";

  // Estados del flujo: 1 = Buscar, 2 = Seleccionar Asistencia/Pases, 3 = Éxito, "register" = Formulario libre/auto-registro
  const [step, setStep] = useState<1 | 2 | 3 | "register">(
    isAbierto && !directGuestId ? "register" : 1
  );

  // Estado 1: Búsqueda
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<GuestSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Estado 2: Invitado seleccionado y formulario
  const [selectedGuest, setSelectedGuest] = useState<GuestSearchResult | null>(null);
  const [asistencia, setAsistencia] = useState<"SI" | "NO">("SI");
  const [confirmedPax, setConfirmedPax] = useState<number>(1);
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Estado 3: Confirmación exitosa
  const [confirmedDetails, setConfirmedDetails] = useState<{
    name: string;
    confirmed_pax: number;
    max_pax: number;
    status: string;
  } | null>(null);

  // Fallback Manual
  const [manualName, setManualName] = useState("");
  const [manualPhone, setManualPhone] = useState("");
  const [manualPax, setManualPax] = useState("2");
  const [manualSubmitted, setManualSubmitted] = useState(false);
  const [isSubmittingManual, setIsSubmittingManual] = useState(false);
  const [manualError, setManualError] = useState("");

  // 1. Detección y carga directa de invitado por URL (?guest=UUID o ?guest_id=UUID)
  useEffect(() => {
    if (preview || !directGuestId) return;

    let isMounted = true;
    setIsSearching(true);

    fetch(
      `/api/events/${encodeURIComponent(slug)}/guests/search?id=${encodeURIComponent(directGuestId)}`
    )
      .then(async (res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((guest) => {
        if (isMounted && guest && guest.id) {
          setSelectedGuest(guest);
          setConfirmedPax(Math.min(guest.max_pax || 1, 2));
          setAsistencia("SI");
          setStep(2); // Salta directamente al Estado 2
        }
      })
      .catch((err) => {
        console.warn("No se pudo cargar el invitado directo por URL:", err);
      })
      .finally(() => {
        if (isMounted) setIsSearching(false);
      });

    return () => {
      isMounted = false;
    };
  }, [directGuestId, slug, preview]);

  // Debounce para búsqueda pública
  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    const trimmed = searchQuery.trim();
    if (trimmed.length < 3) {
      setSearchResults([]);
      setIsSearching(false);
      setHasSearched(false);
      return;
    }

    setIsSearching(true);
    debounceTimer.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/events/${encodeURIComponent(slug)}/guests/search?q=${encodeURIComponent(trimmed)}`
        );
        if (res.ok) {
          const data = await res.json();
          setSearchResults(Array.isArray(data) ? data : []);
        } else {
          setSearchResults([]);
        }
      } catch (err) {
        console.error("Error al buscar invitado:", err);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
        setHasSearched(true);
      }
    }, 350);

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [searchQuery, slug]);

  // Selección de invitado de la lista
  const handleSelectGuest = (guest: GuestSearchResult) => {
    setSelectedGuest(guest);
    setConfirmedPax(Math.min(guest.max_pax, 2));
    setAsistencia("SI");
    setSubmitError("");
    setStep(2);
  };

  // Envío del RSVP
  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (preview) return;
    if (!selectedGuest) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const contactVal = phone.trim();
      const payload = {
        guest_id: selectedGuest.id,
        status: asistencia === "SI" ? "attending" : "declined",
        confirmed_pax: asistencia === "SI" ? confirmedPax : 0,
        phone: isSmsEnabled ? contactVal || undefined : undefined,
        email: !isSmsEnabled ? contactVal || undefined : undefined,
        notes: notes.trim() || undefined,
      };

      const res = await fetch(`/api/events/${encodeURIComponent(slug)}/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "No se pudo registrar la confirmación.");
      }

      // Si asiste, lanzar confeti
      if (asistencia === "SI") {
        try {
          confetti({
            particleCount: 90,
            spread: 75,
            origin: { y: 0.75 },
            colors: ["#C5A059", "#EED3A1", "#7A002A", "#FFFFFF"],
          });
        } catch (_) {}
      }

      setConfirmedDetails({
        name: selectedGuest.name,
        confirmed_pax: asistencia === "SI" ? confirmedPax : 0,
        max_pax: selectedGuest.max_pax,
        status: payload.status,
      });

      setStep(3);
    } catch (err: any) {
      setSubmitError(err.message || "Ocurrió un error al enviar. Intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Google Calendar URL generator
  const getGoogleCalendarUrl = () => {
    const title = encodeURIComponent(eventTitle);
    const details = encodeURIComponent(`¡Celebración de ${eventTitle}!`);
    const dateParam = eventDate
      ? new Date(eventDate).toISOString().replace(/-|:|\.\d\d\d/g, "")
      : "";
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&dates=${dateParam}/${dateParam}`;
  };

  // Notificar por WhatsApp / SMS
  const handleShareToWhatsApp = () => {
    if (!confirmedDetails) return;
    const phoneClean = (telefonoWhatsapp || "").replace(/[^0-9]/g, "");
    let text = `Confirmación de asistencia para ${eventTitle}:\n`;
    text += `Invitado: ${confirmedDetails.name}\n`;
    if (confirmedDetails.status === "attending") {
      text +=
        confirmedDetails.confirmed_pax === confirmedDetails.max_pax
          ? `Pases Confirmados: ${confirmedDetails.confirmed_pax}`
          : `Confirmó ${confirmedDetails.confirmed_pax} de ${confirmedDetails.max_pax} pases`;
    } else {
      text += `Estado: No podré asistir`;
      if (notes) text += `\nMensaje: ${notes}`;
    }

    const url = phoneClean
      ? `sms:${phoneClean}?&body=${encodeURIComponent(text)}`
      : `sms:?body=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  // Envío de registro directo para Modo Híbrido o Modo Abierto
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (preview) return;
    if (!manualName.trim()) return;

    setIsSubmittingManual(true);
    setManualError("");

    try {
      const contactVal = manualPhone.trim();
      const payload = {
        slug,
        nombreInvitado: manualName.trim(),
        telefono: isSmsEnabled ? contactVal || undefined : undefined,
        email: !isSmsEnabled ? contactVal || undefined : undefined,
        pases: Number(manualPax) || 1,
        asistira: true,
        acompanantes: notes.trim() || undefined,
      };

      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || "No se pudo procesar tu confirmación.");
      }

      // Si asiste, lanzar confeti
      try {
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.75 },
          colors: ["#C5A059", "#EED3A1", "#7A002A", "#FFFFFF"],
        });
      } catch (_) {}

      setConfirmedDetails({
        name: manualName.trim(),
        confirmed_pax: Number(manualPax) || 1,
        max_pax: Number(manualPax) || 1,
        status: "attending",
      });

      setStep(3);
    } catch (err: any) {
      setManualError(err.message || "Ocurrió un error al enviar tu confirmación.");
    } finally {
      setIsSubmittingManual(false);
    }
  };

  return (
    <div className={`w-full max-w-[340px] mx-auto p-5 sm:p-6 shadow-xl border ${c.card} ${accentBgColor} text-center select-none`}>
      {/* En vista previa el formulario se muestra pero no envía nada: el
          fieldset deshabilitado bloquea todos los controles (clic y
          teclado) y los envíos están bloqueados en los handlers. */}
      <fieldset disabled={preview} className="min-w-0 border-0 p-0 m-0">
      {preview && (
        <p className={`text-[10px] font-semibold tracking-wider uppercase ${c.muted} mb-3`}>
          {isEn ? "Preview — this form does not send anything" : "Vista previa — el formulario no envía nada"}
        </p>
      )}
      {/* ─────────────────────────────────────────────────────────────
          ESTADO 1: BÚSQUEDA DEL INVITADO (MODO ESTRICTO & HÍBRIDO)
      ───────────────────────────────────────────────────────────── */}
      {step === 1 && (
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-center gap-2 pt-1" aria-hidden="true">
              <span className="h-px w-8" style={{ backgroundColor: primaryColor, opacity: 0.6 }} />
              <span className="block h-1.5 w-1.5 rotate-45" style={{ backgroundColor: primaryColor }} />
              <span className="h-px w-8" style={{ backgroundColor: primaryColor, opacity: 0.6 }} />
            </div>
            {!tituloOculto && (
              <h3
                className="text-xs font-bold uppercase tracking-[0.2em] mt-1"
                style={{ color: primaryColor }}
              >
                {isEn ? (rsvpTituloEn || "WILL YOU JOIN US?") : (rsvpTitulo || "¿SERÁS PARTE DE")}
              </h3>
            )}
            {!subtituloOculto && (
              <h2
                className="text-3xl font-serif italic mt-0.5"
                style={{ color: primaryColor }}
              >
                {isEn ? (rsvpSubtituloEn || "Our Celebration?") : (rsvpSubtitulo || "Mi Celebración?")}
              </h2>
            )}
            <p className={`text-[10px] font-semibold tracking-wider uppercase ${c.body} mt-2`}>
              {isEn ? deadlineTextEn : deadlineText}
            </p>
          </div>

          <div className="text-left pt-1">
            <label className={`block text-[10px] font-bold tracking-wider uppercase ${c.label} mb-1.5`}>
              {isEn ? "Find your name on the guest list:" : "Escribe tu nombre o apellido:"}
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isEn ? "e.g. Rodriguez Family or Maria..." : "Ej. Familia Rodríguez o María..."}
                className={`w-full pl-9 pr-8 py-2.5 border ${c.input} rounded-2xl text-xs focus:outline-none focus:ring-2 transition`}
              />
              <Search className={`w-4 h-4 ${c.muted} absolute left-3 top-1/2 -translate-y-1/2`} />
              {isSearching && (
                <Loader2 className={`w-3.5 h-3.5 animate-spin ${c.muted} absolute right-3 top-1/2 -translate-y-1/2`} />
              )}
            </div>
            <p className={`text-[9px] ${c.muted} mt-1`}>
              {isEn ? "Type at least 3 characters to search." : "Escribe al menos 3 letras para buscar tu pase."}
            </p>
          </div>

          {/* Resultados de búsqueda */}
          {searchQuery.trim().length >= 3 && (
            <div className="space-y-2 pt-1 animate-fade-in">
              {searchResults.length > 0 ? (
                <div className="space-y-2">
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${c.body} text-left`}>
                    {isEn ? "Matching Guests Found:" : "Resultados encontrados:"}
                  </p>
                  {searchResults.map((guest) => (
                    <button
                      key={guest.id}
                      onClick={() => handleSelectGuest(guest)}
                      className={`w-full p-3 rounded-2xl border ${c.resultBtn} transition flex items-center justify-between text-left group cursor-pointer shadow-xs`}
                    >
                      <div>
                        <p className={`text-xs font-bold ${c.resultName}`}>
                          {guest.name}
                        </p>
                        <p className={`text-[10px] ${c.body} flex items-center gap-1 mt-0.5`}>
                          <Users className={`w-3 h-3 ${c.muted}`} />
                          <span>
                            {guest.max_pax} {guest.max_pax === 1 ? (isEn ? "Pass" : "Pase asignado") : (isEn ? "Passes" : "Pases asignados")}
                          </span>
                          {guest.status === "attending" && (
                            <span className={`${c.attendSub} font-bold ml-1.5`}>✓ Ya confirmado</span>
                          )}
                        </p>
                      </div>
                      <ChevronRight className={`w-4 h-4 ${c.muted} group-hover:translate-x-0.5 transition-transform`} />
                    </button>
                  ))}
                </div>
              ) : hasSearched && !isSearching ? (
                isEstricto ? (
                  /* Modo Estricto: Solo lista oficial */
                  <div className={`p-3.5 rounded-2xl border ${c.errorBox} text-xs text-center space-y-1`}>
                    <p className="font-bold">
                      {isEn ? "You are not on the official guest list." : "No estás en la lista oficial."}
                    </p>
                    <p className={`text-[10px] ${c.errorSub}`}>
                      {isEn
                        ? "Contact the hosts to request your passes."
                        : "Por favor contacta directamente a los anfitriones."}
                    </p>
                  </div>
                ) : (
                  /* Modo Híbrido: Registro de nuevo invitado */
                  <div className={`p-3.5 rounded-2xl border ${c.ctaBox} text-xs text-center space-y-2`}>
                    <p className={`font-semibold ${c.title}`}>
                      {isEn ? "Can't find your name?" : "¿No encuentras tu nombre en la lista?"}
                    </p>
                    <p className={`text-[11px] ${c.label} leading-relaxed`}>
                      {isEn
                        ? "Register here to confirm your attendance."
                        : "Regístrate aquí para confirmar tu asistencia a la celebración."}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setManualName(searchQuery.trim());
                        setStep("register");
                      }}
                      className={`w-full py-2.5 px-3 rounded-xl ${c.goldBtn} text-xs font-bold transition shadow-xs cursor-pointer flex items-center justify-center gap-1.5`}
                    >
                      <Sparkles className={`w-3.5 h-3.5 ${c.goldBtnIcon}`} />
                      <span>{isEn ? "Confirm RSVP" : "Confirmar Asistencia"}</span>
                    </button>
                  </div>
                )
              ) : null}
            </div>
          )}

          {/* Mini sección de confirmación telefónica directa */}
          {permitirConfirmacionTelefono && Boolean(telefonoWhatsapp) && (
            <div className={`pt-3.5 mt-2 border-t ${c.dividerRose} text-center animate-fade-in`}>
              {!telefonoOculto && (
                <p className={`text-[10px] uppercase font-bold tracking-wider ${c.muted} mb-1.5 flex items-center justify-center gap-1.5`}>
                  <Phone className={`w-3 h-3 ${c.phoneIcon}`} />
                  <span>{isEn ? (rsvpTelefonoTituloEn || "Prefer to RSVP by phone?") : (rsvpTelefonoTitulo || "¿Prefieres confirmar por teléfono?")}</span>
                </p>
              )}
              <a
                href={`tel:${dialPhone}`}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full border ${c.phonePill} text-xs font-semibold transition shadow-xs active:scale-95`}
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{isEn ? "Call" : "Llamar"}</span>
                <span className="font-bold underline underline-offset-2">{formattedPhone}</span>
              </a>
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          ESTADO 2: SELECCIÓN DE ASISTENCIA Y PASES
      ───────────────────────────────────────────────────────────── */}
      {step === 2 && selectedGuest && (
        <form onSubmit={handleSubmitRsvp} className="space-y-4 text-left">
          <button
            type="button"
            onClick={() => setStep(1)}
            className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${c.backBtn} transition cursor-pointer mb-1`}
          >
            <ArrowLeft className="w-3 h-3" />
            <span>{isEn ? "Change guest" : "Buscar otro invitado"}</span>
          </button>

          <div className={`border-b ${c.divider} pb-3`}>
            <span className={`text-[11px] ${c.body} uppercase font-semibold tracking-wider`}>
              {isEn ? "Welcome," : "Hola,"}
            </span>
            <h3 className={`text-base font-bold ${c.title} leading-tight`}>
              {selectedGuest.name}
            </h3>
            <p className={`text-[11px] ${c.body} mt-0.5`}>
              {isEn ? `You have ${selectedGuest.max_pax} allotted pass(es).` : `Tienes hasta ${selectedGuest.max_pax} ${selectedGuest.max_pax === 1 ? "pase asignado" : "pases asignados"}.`}
            </p>
          </div>

          {/* Selector de presencia (Radio Buttons) */}
          <div>
            <label className={`block text-[10px] font-bold tracking-wider uppercase ${c.label} mb-2`}>
              {isEn ? "¿Will you attend?" : "¿Podrás acompañarnos?"}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAsistencia("SI")}
                className={`py-2.5 px-3 rounded-2xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  asistencia === "SI" ? `${c.yesSel} shadow-xs` : c.toggleOff
                }`}
              >
                <CheckCircle2 className={`w-3.5 h-3.5 ${c.yesIcon}`} />
                <span>{isEn ? "Yes, I will attend" : "Sí, asistiré"}</span>
              </button>

              <button
                type="button"
                onClick={() => setAsistencia("NO")}
                className={`py-2.5 px-3 rounded-2xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  asistencia === "NO" ? `${c.noSel} shadow-xs` : c.toggleOff
                }`}
              >
                <XCircle className={`w-3.5 h-3.5 ${c.noIcon}`} />
                <span>{isEn ? "Cannot attend" : "No podré asistir"}</span>
              </button>
            </div>
          </div>

          {/* Si selecciona "Sí, asistiré" */}
          {asistencia === "SI" ? (
            <div className="space-y-3 pt-1">
              <div>
                <label className={`block text-[10px] font-bold tracking-wider uppercase ${c.label} mb-1`}>
                  {isEn ? "Confirmed Guests / Passes:" : "Número de personas que asistirán:"}
                </label>
                <select
                  value={confirmedPax}
                  onChange={(e) => setConfirmedPax(Number(e.target.value))}
                  className={`w-full border ${c.input} rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 font-medium`}
                >
                  {Array.from({ length: selectedGuest.max_pax }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n} className={c.option}>
                      {n} {n === 1 ? (isEn ? "Person / Pass" : "Persona / Pase") : (isEn ? "Persons / Passes" : "Personas / Pases")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block text-[10px] font-bold tracking-wider uppercase ${c.label} mb-1`}>
                  {isSmsEnabled
                    ? isEn
                      ? "MOBILE NUMBER TO RECEIVE YOUR PASSES VIA SMS:"
                      : "MÓVIL PARA RECIBIR TUS PASES POR SMS:"
                    : isEn
                    ? "EMAIL TO RECEIVE YOUR PASSES:"
                    : "CORREO ELECTRÓNICO PARA RECIBIR TUS PASES:"}
                </label>
                <input
                  type={isSmsEnabled ? "tel" : "email"}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={
                    isSmsEnabled
                      ? "(818) 555-0123"
                      : isEn
                      ? "name@example.com"
                      : "nombre@ejemplo.com"
                  }
                  className={`w-full border ${c.input} rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2`}
                />
                <p className={`text-xs ${c.helperTel} mt-1 text-left`}>
                  {isSmsEnabled
                    ? isEn
                      ? "We'll send your access details and location via text message."
                      : "Te enviaremos los detalles de tu acceso y ubicación por mensaje de texto."
                    : isEn
                    ? "We'll send your access details and location via email."
                    : "Te enviaremos los detalles de tu acceso y ubicación por email."}
                </p>
              </div>
            </div>
          ) : (
            /* Si selecciona "No podré asistir" */
            <div className="pt-1">
              <label className={`block text-[10px] font-bold tracking-wider uppercase ${c.label} mb-1`}>
                {isEn ? "Message for the hosts (Optional):" : "Mensaje para los anfitriones (Opcional):"}
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder={isEn ? "Wishing you the absolute best on this special day!" : "¡Les deseamos lo mejor en este gran día! No podremos ir por..."}
                className={`w-full border ${c.input} rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 resize-none`}
              />
            </div>
          )}

          {submitError && (
            <p className={`text-[11px] font-semibold p-2.5 rounded-xl border ${c.errorBox}`}>
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full mt-3 py-3 rounded-full ${c.submitText} font-bold text-xs tracking-wider uppercase shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50`}
            style={{ backgroundColor: primaryColor }}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{isEn ? "Confirming..." : "Guardando..."}</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>{asistencia === "SI" ? textoBoton : (isEn ? "Send Response" : "Enviar Respuesta")}</span>
              </>
            )}
          </button>
        </form>
      )}

      {/* ─────────────────────────────────────────────────────────────
          ESTADO 3: CONFIRMACIÓN EXITOSA
      ───────────────────────────────────────────────────────────── */}
      {step === 3 && confirmedDetails && (
        <div className="space-y-4 py-2 animate-fade-in">
          <div className={`w-12 h-12 mx-auto rounded-full border ${c.check} flex items-center justify-center shadow-xs`}>
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div>
            <h3 className={`text-base font-bold ${c.title} font-serif`}>
              {isEn ? "RSVP Confirmed Successfully!" : "¡Confirmación registrada con éxito!"}
            </h3>
            <p className={`text-xs ${c.label} mt-1`}>
              {confirmedDetails.name}
            </p>
          </div>

          {confirmedDetails.status === "attending" ? (
            <div className={`rounded-2xl border ${c.attendBox} p-3.5 text-center`}>
              <p className="font-semibold text-sm">
                {isEn
                  ? confirmedDetails.confirmed_pax === confirmedDetails.max_pax
                    ? `Confirmed passes: ${confirmedDetails.confirmed_pax}`
                    : `You confirmed ${confirmedDetails.confirmed_pax} of your ${confirmedDetails.max_pax} passes`
                  : confirmedDetails.confirmed_pax === confirmedDetails.max_pax
                    ? `Pases confirmados: ${confirmedDetails.confirmed_pax}`
                    : `Confirmaste ${confirmedDetails.confirmed_pax} de tus ${confirmedDetails.max_pax} pases`}
              </p>
              <p className={`text-xs ${c.attendSub} mt-0.5`}>
                {isEn ? "We can't wait to celebrate with you!" : "¡Te esperamos con muchísima emoción!"}
              </p>
            </div>
          ) : (
            <div className={`p-3.5 rounded-2xl border ${c.declineBox} text-xs`}>
              <p className="font-semibold">
                {isEn ? "Thank you for letting us know." : "Gracias por avisarnos."}
              </p>
              <p className={`text-[11px] ${c.body} mt-0.5`}>
                {isEn ? "You will be dearly missed in our hearts." : "Te extrañaremos en esta gran celebración."}
              </p>
            </div>
          )}

          {/* Botones directos requeridos por la auditoría */}
          <div className="space-y-2 pt-2">
            {ceremoniaMapUrl && recepcionMapUrl ? (
              <>
                <a
                  href={ceremoniaMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full py-2.5 px-3 rounded-xl border ${c.linkBtn} text-xs font-semibold flex items-center justify-center gap-2 transition`}
                >
                  <MapPin className={`w-3.5 h-3.5 ${c.linkIcon}`} />
                  <span>{isEn ? "⛪ Church / Ceremony Directions" : "⛪ Cómo llegar a la Misa"}</span>
                </a>
                <a
                  href={recepcionMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full py-2.5 px-3 rounded-xl border ${c.linkBtn} text-xs font-semibold flex items-center justify-center gap-2 transition`}
                >
                  <MapPin className={`w-3.5 h-3.5 ${c.linkIcon}`} />
                  <span>{isEn ? "🏰 Reception / Hall Directions" : "🏰 Cómo llegar al Salón"}</span>
                </a>
              </>
            ) : recepcionMapUrl ? (
              <a
                href={recepcionMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full py-2.5 px-3 rounded-xl border ${c.linkBtn} text-xs font-semibold flex items-center justify-center gap-2 transition`}
              >
                <MapPin className={`w-3.5 h-3.5 ${c.linkIcon}`} />
                <span>{isEn ? "Directions (Google Maps)" : "Cómo llegar (Google Maps)"}</span>
              </a>
            ) : ceremoniaMapUrl ? (
              <a
                href={ceremoniaMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full py-2.5 px-3 rounded-xl border ${c.linkBtn} text-xs font-semibold flex items-center justify-center gap-2 transition`}
              >
                <MapPin className={`w-3.5 h-3.5 ${c.linkIcon}`} />
                <span>{isEn ? "Ceremony Directions (Google Maps)" : "Cómo llegar a la Ceremonia"}</span>
              </a>
            ) : null}

            <a
              href={getGoogleCalendarUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full py-2.5 px-3 rounded-xl border ${c.linkBtn} text-xs font-semibold flex items-center justify-center gap-2 transition`}
            >
              <Calendar className={`w-3.5 h-3.5 ${c.linkIcon}`} />
              <span>{isEn ? "Add to Calendar" : "Agregar al Calendario"}</span>
            </a>

            {/* Avisar a la anfitriona por SMS */}
            <button
              onClick={handleShareToWhatsApp}
              className={`w-full py-2.5 px-3 rounded-xl ${c.goldBtn} text-xs font-bold flex items-center justify-center gap-2 transition shadow-xs cursor-pointer`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isEn ? "Share Confirmation via SMS" : "Compartir Confirmación por SMS"}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (isAbierto) {
                setStep("register");
                setManualName("");
                setManualPhone("");
              } else {
                setStep(1);
                setSelectedGuest(null);
                setSearchQuery("");
              }
            }}
            className={`text-[10px] ${c.backBtn} uppercase tracking-wider font-semibold transition cursor-pointer pt-2`}
          >
            {isEn ? "Modify or confirm another guest" : "Modificar o confirmar otro invitado"}
          </button>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          ESTADO: REGISTRO LIBRE / AUTO-REGISTRO (MODO HÍBRIDO & ABIERTO)
      ───────────────────────────────────────────────────────────── */}
      {step === "register" && (
        <div className="space-y-3.5 text-left animate-fade-in">
          {!isAbierto && (
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${c.backBtn} transition cursor-pointer mb-1`}
            >
              <ArrowLeft className="w-3 h-3" />
              <span>{isEn ? "Back to search" : "Volver a buscar"}</span>
            </button>
          )}

          {isAbierto && (
            <div className="text-center pb-1">
              <div className="flex items-center justify-center gap-2 pt-1" aria-hidden="true">
                <span className="h-px w-8" style={{ backgroundColor: primaryColor, opacity: 0.6 }} />
                <span className="block h-1.5 w-1.5 rotate-45" style={{ backgroundColor: primaryColor }} />
                <span className="h-px w-8" style={{ backgroundColor: primaryColor, opacity: 0.6 }} />
              </div>
              {!tituloOculto && (
                <h3
                  className="text-xs font-bold uppercase tracking-[0.2em] mt-1"
                  style={{ color: primaryColor }}
                >
                  {isEn ? (rsvpTituloEn || "WILL YOU JOIN US?") : (rsvpTitulo || "CONFIRMA TU ASISTENCIA")}
                </h3>
              )}
              {!subtituloOculto && (
                <h2
                  className="text-3xl font-serif italic mt-0.5"
                  style={{ color: primaryColor }}
                >
                  {isEn ? (rsvpSubtituloEn || "Our Celebration") : (rsvpSubtitulo || "Nuestra Celebración")}
                </h2>
              )}
              <p className={`text-[10px] font-semibold tracking-wider uppercase ${c.body} mt-2`}>
                {isEn ? deadlineTextEn : deadlineText}
              </p>
            </div>
          )}

          <div>
            <h3 className={`text-sm font-bold ${c.title} leading-tight`}>
              {isEn ? "Guest Confirmation" : "Confirmación de Asistencia"}
            </h3>
            <p className={`text-[11px] ${c.body} leading-relaxed mt-0.5`}>
              {isEn
                ? "Enter your details to secure your passes and confirm your attendance."
                : "Completa tus datos para confirmar tu asistencia y asegurar tus pases."}
            </p>
          </div>

          <form onSubmit={handleRegisterSubmit} className="space-y-3 pt-1">
            <div>
              <label className={`block text-[10px] font-bold tracking-wider uppercase ${c.label} mb-1`}>
                {isEn ? "Full Name / Family *" : "Nombre Completo o Familia *"}
              </label>
              <input
                type="text"
                required
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                placeholder={isEn ? "e.g. Rodriguez Family or John Doe" : "Ej. Familia Rodríguez o María López"}
                className={`w-full border ${c.input} rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2`}
              />
            </div>

            <div>
              <label className={`block text-[10px] font-bold tracking-wider uppercase ${c.label} mb-1`}>
                {isSmsEnabled
                  ? isEn
                    ? "MOBILE NUMBER TO RECEIVE YOUR PASSES VIA SMS *"
                    : "MÓVIL PARA RECIBIR TUS PASES POR SMS *"
                  : isEn
                  ? "EMAIL TO RECEIVE YOUR PASSES *"
                  : "CORREO ELECTRÓNICO PARA RECIBIR TUS PASES *"}
              </label>
              <input
                type={isSmsEnabled ? "tel" : "email"}
                required
                value={manualPhone}
                onChange={(e) => setManualPhone(e.target.value)}
                placeholder={isSmsEnabled ? "(818) 555-0123" : "nombre@ejemplo.com"}
                className={`w-full border ${c.input} rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2`}
              />
              <p className={`text-xs ${c.helperTel} mt-1`}>
                {isSmsEnabled
                  ? isEn
                    ? "We'll send your access details and location via text message."
                    : "Te enviaremos los detalles de tu acceso y ubicación por mensaje de texto."
                  : isEn
                  ? "We'll send your access details and location via email."
                  : "Te enviaremos los detalles de tu acceso y ubicación por email."}
              </p>
            </div>

            <div>
              <label className={`block text-[10px] font-bold tracking-wider uppercase ${c.label} mb-1`}>
                {isEn ? "Number of Passes" : "Número de Pases"}
              </label>
              {/* CONVENCIÓN: maxPasesPorInvitado === 0 = SIN LÍMITE → campo numérico
                  con −/+ (tope de sanidad 200). Con límite (>0), select 1..N. */}
              {maxPasesPorInvitado === 0 ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={isEn ? "One less pass" : "Un pase menos"}
                    onClick={() => setManualPax(String(Math.max(1, (Number(manualPax) || 1) - 1)))}
                    className={`w-9 h-9 shrink-0 border ${c.counterBtn} rounded-xl text-base font-bold flex items-center justify-center active:scale-95 transition`}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={manualPax}
                    onChange={(e) => setManualPax(e.target.value.replace(/[^0-9]/g, ""))}
                    className={`w-full border ${c.input} rounded-xl px-3 py-2 text-xs text-center focus:outline-none focus:ring-2 font-medium`}
                  />
                  <button
                    type="button"
                    aria-label={isEn ? "One more pass" : "Un pase más"}
                    onClick={() => setManualPax(String(Math.min(200, (Number(manualPax) || 1) + 1)))}
                    className={`w-9 h-9 shrink-0 border ${c.counterBtn} rounded-xl text-base font-bold flex items-center justify-center active:scale-95 transition`}
                  >
                    +
                  </button>
                </div>
              ) : (
                <select
                  value={manualPax}
                  onChange={(e) => setManualPax(e.target.value)}
                  className={`w-full border ${c.input} rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 font-medium`}
                >
                  {Array.from({ length: Math.max(1, maxPasesPorInvitado) }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={String(n)} className={c.option}>
                      {n} {n === 1 ? (isEn ? "Pass" : "Pase") : (isEn ? "Passes" : "Pases")}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {manualError && (
              <div className={`p-3 rounded-2xl border ${c.errorBox} text-xs text-left space-y-1`}>
                <p className="font-bold flex items-center gap-1.5">
                  <span>⚠️</span>
                  <span>{isEn ? "Notice" : "Atención"}</span>
                </p>
                <p className="text-[11px] leading-relaxed">{manualError}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmittingManual}
              className={`w-full mt-2 py-3 rounded-full ${c.submitText} font-bold text-xs tracking-wider uppercase shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50`}
              style={{ backgroundColor: primaryColor }}
            >
              {isSubmittingManual ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{isEn ? "CONFIRMING..." : "CONFIRMANDO..."}</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>{textoBoton}</span>
                </>
              )}
            </button>
          </form>

          {/* Mini sección de confirmación telefónica directa */}
          {permitirConfirmacionTelefono && Boolean(telefonoWhatsapp) && (
            <div className={`pt-3 mt-1 border-t ${c.dividerRose} text-center animate-fade-in`}>
              {!telefonoOculto && (
                <p className={`text-[10px] uppercase font-bold tracking-wider ${c.muted} mb-1.5 flex items-center justify-center gap-1.5`}>
                  <Phone className={`w-3 h-3 ${c.phoneIcon}`} />
                  <span>{isEn ? (rsvpTelefonoTituloEn || "Prefer to RSVP by phone?") : (rsvpTelefonoTitulo || "¿Prefieres confirmar por teléfono?")}</span>
                </p>
              )}
              <a
                href={`tel:${dialPhone}`}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full border ${c.phonePill} text-xs font-semibold transition shadow-xs active:scale-95`}
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{isEn ? "Call" : "Llamar"}</span>
                <span className="font-bold underline underline-offset-2">{formattedPhone}</span>
              </a>
            </div>
          )}
        </div>
      )}
      </fieldset>
    </div>
  );
}
