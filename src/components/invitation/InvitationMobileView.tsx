import React, { useState } from "react";
import {
  MapPin,
  Gift,
  Heart,
  Sparkles,
  ExternalLink,
  Users,
  Compass,
} from "lucide-react";
import { getTemplate, TemplateId } from "@/lib/templates";
import { isSectionEnabledInEvent, SeccionId } from "@/config/templateSections";
import { getMapEmbedUrl, getMapDirectionsUrl } from "@/lib/maps";
import AudioPlayer from "./AudioPlayer";
import CountdownTimer from "./CountdownTimer";
import RsvpSection from "./RsvpSection";
import TimelineSection, { TimelineItem } from "./TimelineSection";
import AddToCalendarButton from "./AddToCalendarButton";
import EnvelopeIntro from "./EnvelopeIntro";

export interface InvitationData {
  id?: string;
  slug: string;
  tipoEvento: "QUINCEANERA" | "BODA" | "CUMPLEANOS";
  estiloPlantilla: TemplateId;
  titulo: string; // ej. "Elsy" o "Sofía & Alejandro"
  subtitulo?: string | null; // ej. "An Unforgettable Celebration Awaits"
  subtituloEn?: string | null; // Subtítulo en inglés (si vacío, usa subtitulo)
  mostrarFrasePersonalizada?: boolean;
  frasePersonalizada?: string | null;
  frasePersonalizadaEn?: string | null;
  fechaEvento: string | Date;
  fechaTextoPersonalizada?: string | null; // ej. "DECEMBER 05, 2026 AT 2 PM"
  fotoPortadaUrl: string;
  fotoInfanciaUrl?: string | null;
  fotoActualUrl?: string | null;
  fotoCierreUrl?: string | null;
  fotoZapato1Url?: string | null;
  fotoZapato2Url?: string | null;
  ogTitulo?: string | null;
  ogDescripcion?: string | null;
  ogImagenUrl?: string | null;
  musicaUrl?: string | null;
  musicaTitulo?: string | null;
  reproducirMusicaAlAbrir?: boolean;
  telefonoWhatsappRsvp: string;
  fechaLimiteRsvp?: string | null;
  maxPasesPorInvitado?: number;
  fotosInvitadosActivas?: boolean;

  ceremoniaNombre?: string | null;
  ceremoniaDireccion?: string | null;
  ceremoniaMapUrl?: string | null;
  mostrarCeremonia?: boolean;

  recepcionNombre: string;
  recepcionDireccion: string;
  recepcionMapUrl: string;
  mostrarRecepcion?: boolean;

  // Placa de Fecha & Recinto (Paso 3)
  fechaPlacaMes?: string | null;
  mostrarFechaPlacaHora?: boolean;
  fechaPlacaHora?: string | null;
  fechaPlacaHoraEn?: string | null;
  fechaPlacaLugar?: string | null;

  // Protocolo, Regalos y RSVP (Paso 4)
  countdownEncabezado?: string | null;
  countdownEncabezadoEn?: string | null;
  dressCodeEtiqueta?: string | null;
  dressCodeColoresReservados?: string | null;
  regalosMensaje?: string | null;
  regalosMensajeEn?: string | null;
  mostrarMesaRegalos?: boolean;
  regalosZelle?: string | null;
  regalosCashApp?: string | null;
  rsvpFechaLimite?: string | null;
  rsvpFechaLimiteEn?: string | null;
  rsvpTitulo?: string | null;
  rsvpTituloEn?: string | null;
  rsvpSubtitulo?: string | null;
  rsvpSubtituloEn?: string | null;
  rsvpTelefonoTitulo?: string | null;
  rsvpTelefonoTituloEn?: string | null;
  rsvpDiasAntes?: number | null;
  emailOrganizador?: string | null;
  aforoTotal?: number;

  mostrarDressCode?: boolean;
  dressCodeTitulo?: string | null;
  dressCodeTituloEn?: string | null;
  dressCodeNota?: string | null;
  dressCodeNotaEn?: string | null;
  coloresReservados?: string[];

  celebrationGuideline?: string | null;
  mensajeDespedida?: string | null;
  autorBendicion?: string | null;
  textoDisco?: string | null;

  itinerario?: any[];
  itinerarioJson?: TimelineItem[] | any;
  corteHonorJson?: {
    showQuinceanera?: boolean;
    quinceanera?: string;
    showMiniQuinceanera?: boolean;
    miniQuinceanera?: string;
    showChambelan?: boolean;
    chambelan?: string;
    showMiniChambelan?: boolean;
    miniChambelan?: string;
    showDamas?: boolean;
    damas?: string[];
    showDamitasHojitas?: boolean;
    damitasHojitas?: string[];
    showParents?: boolean;
    parents?: string;
    showPadrinos?: boolean;
    padrinos?: string[];
    chambelanes?: string[];
    showChambelanes?: boolean;
    fotoDamasUrl?: string;
    fotoChambelanesUrl?: string;
    mensajeGratitud?: string;
  } | any;
  mesaRegalosJson?: {
    titulo?: string;
    mensaje?: string;
    plataformas?: string[];
    datosBancarios?: string;
  } | any;
  videoUrl?: string | null;
  galeriaFotosUrls?: string[];
  wishlistUrl?: string | null;
  hospedajeJson?: any;
  transporteJson?: any;
  historiaHitosJson?: any;
  configPlantilla?: Record<string, any> | null;
  idiomaDefault?: string;
  tipoPlan?: string | null;
  /** Plan de la orden de compra (solo lectura, para mostrar en el editor). */
  planOrden?: string | null;
  permiteSms?: boolean;
  modalidadRsvp?: "ESTRICTO" | "HIBRIDO" | "ABIERTO" | string | null;
  permitirConfirmacionTelefono?: boolean;

  // Banner de contacto (barra fija comercial; ver ContactBanner)
  bannerContactoActivo?: boolean;
  bannerContactoTexto?: string | null;
  bannerContactoTelefono?: string | null;
  bannerContactoLlamar?: boolean;
  bannerContactoSms?: boolean;
}

export default function InvitationMobileView({
  data,
  skipIntro = false,
}: {
  data: InvitationData;
  skipIntro?: boolean;
}) {
  const template = getTemplate(data.estiloPlantilla);
  const isSectionActive = (sectionId: SeccionId): boolean =>
    isSectionEnabledInEvent(sectionId, data.configPlantilla, {
      mostrarFrasePersonalizada: data.mostrarFrasePersonalizada,
      mostrarFechaPlacaHora: data.mostrarFechaPlacaHora,
      mostrarDressCode: data.mostrarDressCode,
      mostrarMesaRegalos: data.mostrarMesaRegalos,
      permitirConfirmacionTelefono: data.permitirConfirmacionTelefono,
    });
  const eventDateObj = new Date(data.fechaEvento);

  // Idioma: solo los eventos en español puro nacen en español; en inglés o
  // bilingües el defecto es inglés (mismo patrón que las 5 plantillas con toggle).
  const isBilingual = data.idiomaDefault === "bilingual";
  const [currentLang, setCurrentLang] = useState<"es" | "en">(
    data.idiomaDefault === "es" ? "es" : "en"
  );
  const isEn = currentLang === "en";
  // Frase mostrada (versión en inglés si existe) y corte real (sin datos, no hay sección)
  const fraseMostrada =
    isEn && data.frasePersonalizadaEn ? data.frasePersonalizadaEn : data.frasePersonalizada;
  const corte = data.corteHonorJson;
  const tieneCorte = Boolean(
    corte && (corte.chambelan || corte.damas?.length || corte.parents || corte.padrinos?.length)
  );

  // Fecha por defecto o personalizada
  const formattedDate =
    data.fechaTextoPersonalizada ||
    eventDateObj.toLocaleDateString("en-US", {
      month: "long",
      day: "2-digit",
      year: "numeric",
    }).toUpperCase() + " AT 2 PM";

  return (
    <div
      className="min-h-screen flex justify-center selection:bg-pink-200 antialiased"
      style={{ backgroundColor: template.bgColor }}
    >
      {/* 0. Intro Animada 3D del Sobre con Sello y Desbloqueo de Audio */}
      {!skipIntro && (
        <EnvelopeIntro
          titulo={data.titulo}
          tipoEvento={data.tipoEvento}
          fechaTexto={formattedDate}
          lugarTexto={data.recepcionNombre || data.ceremoniaNombre || data.fechaPlacaLugar || undefined}
          tagline={data.subtitulo || undefined}
          template={template}
          reproducirMusicaAlAbrir={isSectionActive("musica") ? data.reproducirMusicaAlAbrir : false}
          idiomaDefault={data.idiomaDefault}
        />
      )}

      <main
        className="w-full max-w-[440px] min-h-screen shadow-2xl relative overflow-hidden flex flex-col pb-12"
        style={{
          backgroundColor: template.bgColor,
          color: template.textPrimary,
          fontFamily: template.fontBody,
        }}
      >
        {/* Audio flotante */}
        {isSectionActive("musica") && (
          <AudioPlayer audioUrl={data.musicaUrl} template={template} songTitle={data.musicaTitulo} />
        )}

        {/* 1. Barra Superior Fija (Navbar) */}
        <nav
          className="sticky top-0 z-40 bg-white/90 backdrop-blur-md px-6 py-3 flex justify-between items-center text-xs tracking-widest uppercase border-b border-pink-100/60 transition-colors"
          style={{
            fontFamily: template.fontSubheading,
          }}
        >
          <a
            href="#inicio"
            className="hover:text-pink-700 transition font-serif tracking-widest text-[#5A3E44]"
          >
            {isEn ? "Invitation" : "Invitación"}
          </a>
          <a
            href="#rsvp"
            className="font-semibold transition hover:opacity-80 px-3.5 py-1 rounded-full text-xs shadow-sm"
            style={{
              backgroundColor: "#5A3E44",
              color: "#FFFFFF",
            }}
          >
            RSVP
          </a>
          {isBilingual && (
            <div className="flex items-center gap-1 text-[11px] font-bold">
              <button
                onClick={() => setCurrentLang("es")}
                className={!isEn ? "text-[#5A3E44]" : "text-stone-400"}
              >
                ES
              </button>
              <span className="text-stone-300">|</span>
              <button
                onClick={() => setCurrentLang("en")}
                className={isEn ? "text-[#5A3E44]" : "text-stone-400"}
              >
                EN
              </button>
            </div>
          )}
        </nav>

        {/* 2. Portada (Sobre y Lazo con Glitter Oro Rosa) */}
        {isSectionActive("portada") && (
          <section id="inicio" className="px-6 pt-10 pb-6 text-center flex flex-col items-center relative">
          {/* Lluvia de brillos / glitter en la parte superior */}
          <div className="absolute top-2 left-0 right-0 flex justify-around pointer-events-none opacity-60">
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            <Sparkles className="w-5 h-5 text-rose-300 animate-float" />
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <Sparkles className="w-4 h-4 text-rose-300 animate-pulse" />
          </div>

          <div
            className={`w-60 h-60 rounded-3xl bg-gradient-to-tr ${template.ribbonGradient} flex flex-col items-center justify-center shadow-lg relative p-4 border border-pink-200/80 transition-transform duration-500 hover:scale-105`}
          >
            <div className="relative">
              <span className="text-6xl drop-shadow">🎀</span>
              <span className="absolute -top-1 -right-1 text-sm">💎</span>
            </div>
            <div className="flex gap-1.5 mt-3">
              <Sparkles className="w-4 h-4 text-[#D4A59A]" />
              <Sparkles className="w-5 h-5 text-[#C58B95]" />
              <Sparkles className="w-4 h-4 text-[#D4A59A]" />
            </div>
          </div>

          <h1
            className="text-5xl sm:text-6xl mt-8 font-normal"
            style={{
              fontFamily: template.fontHeading,
              color: "#5A3E44",
            }}
          >
            You&apos;re Invited!
          </h1>
          <p
            className="text-[11px] tracking-widest uppercase mt-2 font-medium text-stone-500"
            style={{ fontFamily: template.fontSubheading }}
          >
            {data.subtitulo || "An Unforgettable Celebration Awaits"}
          </p>
        </section>
        )}

        {/* 3. Retrato Principal y Nombre */}
        {isSectionActive("portada") && (
          <section className="px-6 py-6 text-center">
          <p
            className="text-[11px] tracking-widest uppercase text-stone-500 mb-3 font-semibold"
            style={{ fontFamily: template.fontSubheading }}
          >
            {isEn ? "WITH LOVE WE INVITE YOU" : "CON AMOR TE INVITAMOS"}
          </p>

          {/* Fotografía vertical enmarcada en arco superior (solo si hay portada) */}
          {data.fotoPortadaUrl && (
            <div
              className="rounded-t-full overflow-hidden border-4 border-white shadow-xl mx-auto w-72 h-96 relative bg-stone-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.fotoPortadaUrl}
                alt={data.titulo}
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
          )}

          <p
            className="text-[11px] tracking-widest uppercase text-stone-400 mt-6 font-semibold"
            style={{ fontFamily: template.fontSubheading }}
          >
            {data.tipoEvento === "QUINCEANERA"
              ? (isEn ? "CELEBRATE THE QUINCEAÑERA OF" : "CELEBRA LA QUINCEAÑERA DE")
              : (isEn ? "CELEBRATE THE WEDDING OF" : "CELEBRA LA BODA DE")}
          </p>

          {/* Nombre caligráfico + Corazón musical */}
          <div className="flex items-center justify-center gap-2 -mt-1">
            <h2
              className="text-6xl font-normal tracking-wide text-[#5A3E44]"
              style={{
                fontFamily: template.fontHeading,
              }}
            >
              {data.titulo}
            </h2>
            <span className="text-xl animate-pulse" title="Musical Heart">💖🎵</span>
          </div>

          {/* Bloque de fecha entre separadores lineales delgados */}
          {isSectionActive("medallonFecha") && (
            <div className="flex items-center justify-center gap-4 mt-3">
            <div className="h-[1px] w-12 bg-pink-200" />
            <p
              className="text-xs tracking-widest font-semibold text-stone-600"
              style={{
                fontFamily: template.fontSubheading,
              }}
            >
              {formattedDate}
            </p>
            <div className="h-[1px] w-12 bg-pink-200" />
          </div>
          )}
        </section>
        )}

        {/* 4. Cuenta Regresiva Digital (Countdown en Magenta/Vino #9E2A4B) */}
        {isSectionActive("cuentaRegresiva") && (
          <CountdownTimer
          targetDate={data.fechaEvento}
          template={template}
          titulo="I CAN'T WAIT TO CELEBRATE WITH YOU!"
        />
        )}

        {/* 5. Módulo Emocional "From Girl to Señorita" */}
        {(data.fotoInfanciaUrl || data.fotoActualUrl || data.frasePersonalizada) && isSectionActive("dedicatoria") && (
          <section className="px-6 py-8 text-center">
            <h3
              className="text-xs uppercase tracking-widest font-bold mb-4 text-[#5A3E44]"
              style={{ fontFamily: template.fontSubheading }}
            >
              {data.tipoEvento === "QUINCEANERA"
                ? (isEn ? "FROM GIRL TO SEÑORITA" : "DE NIÑA A SEÑORITA")
                : (isEn ? "OUR LOVE STORY" : "NUESTRA HISTORIA DE AMOR")}
            </h3>

            {/* Dos fotos comparativas en marcos redondeados / ovalados */}
            {(data.fotoInfanciaUrl || data.fotoActualUrl) && (
              <div className="grid grid-cols-2 gap-3 mb-4">
                {data.fotoInfanciaUrl && (
                  <div className="flex flex-col items-center">
                    <div className="w-full aspect-square rounded-2xl overflow-hidden shadow-sm border-2 border-white bg-stone-100 relative group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={data.fotoInfanciaUrl}
                        alt="De niña"
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                    </div>
                    <span
                      className="mt-2 text-[10px] font-bold tracking-widest uppercase text-stone-500 font-serif"
                    >
                      {isEn ? "FROM GIRL" : "DE NIÑA"}
                    </span>
                  </div>
                )}

                {data.fotoActualUrl && (
                  <div className="flex flex-col items-center">
                    <div className="w-full aspect-square rounded-2xl overflow-hidden shadow-sm border-2 border-white bg-stone-100 relative group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={data.fotoActualUrl}
                        alt="De señorita"
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                    </div>
                    <span
                      className="mt-2 text-[10px] font-bold tracking-widest uppercase text-[#5A3E44] font-serif"
                    >
                      {isEn ? "TO SEÑORITA" : "A SEÑORITA"}
                    </span>
                  </div>
                )}
              </div>
            )}

            {fraseMostrada ? (
              <p
                className="text-xs leading-relaxed font-light px-2 text-stone-600 mt-2"
              >
                {fraseMostrada}
              </p>
            ) : null}
          </section>
        )}

        {/* 6. Módulo de Confirmación (RSVP con WhatsApp) */}
        {isSectionActive("rsvp") && (
          <RsvpSection
          eventoId={data.id}
          eventoTitulo={data.titulo}
          telefonoWhatsapp={data.telefonoWhatsappRsvp}
          rsvpTitulo={data.rsvpTitulo}
          rsvpTituloEn={data.rsvpTituloEn}
          rsvpSubtitulo={data.rsvpSubtitulo}
          rsvpSubtituloEn={data.rsvpSubtituloEn}
          rsvpTelefonoTitulo={data.rsvpTelefonoTitulo}
          rsvpTelefonoTituloEn={data.rsvpTelefonoTituloEn}
          maxPases={data.maxPasesPorInvitado ?? 4}
          fechaLimite={data.fechaLimiteRsvp}
          template={template}
          permitirConfirmacionTelefono={data.permitirConfirmacionTelefono !== false}
          isEn={isEn}
        />
        )}

        {/* 7. Mesa de Regalos / Lluvia de Sobres (The Registry) */}
        {isSectionActive("mesaRegalos") && (
          <section className="px-6 py-6">
          <div
            className="p-6 rounded-3xl border border-pink-100 shadow-sm text-center bg-white"
          >
            <span className="text-3xl">🎁</span>
            <h3
              className="text-xs uppercase tracking-widest font-bold mt-2 text-[#5A3E44]"
              style={{ fontFamily: template.fontSubheading }}
            >
              {data.mesaRegalosJson?.titulo || (isEn ? "THE REGISTRY" : "MESA DE REGALOS")}
            </h3>

            <p className="text-xs text-stone-600 mt-2 leading-relaxed font-light">
              {data.mesaRegalosJson?.mensaje ||
                (isEn
                  ? "Celebrating with you is the greatest gift of all. For guests who wish to bring a contribution, is warmly appreciated."
                  : "Celebrar contigo es el mayor regalo. Si deseas traer una aportación, será muy apreciada.")}
            </p>

            {/* Badges de opciones de aportación (Zelle / CashApp / Urna de sobres) */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
              <span className="px-3 py-1.5 rounded-xl bg-pink-50 border border-pink-100 text-[11px] font-semibold text-[#5A3E44]">
                ✉️ Urna de Sobres
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-100 text-[11px] font-semibold text-purple-800">
                💜 Zelle
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-100 text-[11px] font-semibold text-emerald-800">
                💵 CashApp / Efectivo
              </span>
            </div>

            {data.mesaRegalosJson?.datosBancarios && (
              <div
                className="mt-3 p-3 rounded-xl text-xs font-mono select-all bg-[#FFF9FA] border border-pink-100 text-[#5A3E44]"
              >
                {data.mesaRegalosJson.datosBancarios}
              </div>
            )}
          </div>
        </section>
        )}

        {/* 8. Ubicación con Mapa (The Location) */}
        {isSectionActive("ubicaciones") && (
          <section className="px-6 py-6 space-y-4">
          <div className="text-center mb-2">
            <span className="text-2xl">📍</span>
            <h3
              className="text-sm uppercase tracking-widest font-bold mt-1 text-[#5A3E44]"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              {isEn ? "THE LOCATION" : "LA UBICACIÓN"}
            </h3>
          </div>

          {/* Salón de Recepción */}
          {data.mostrarRecepcion !== false && (
          <div
            className="p-6 rounded-3xl border border-pink-100 shadow-sm text-center bg-white"
          >
            <h4 className="text-sm font-bold text-stone-800" style={{ fontFamily: template.fontSubheading }}>
              {data.recepcionNombre}
            </h4>
            <p className="text-xs text-stone-500 mt-1">
              {data.recepcionDireccion}
            </p>

            {/* MAPA EMBEBIDO INTERACTIVO */}
            {(() => {
              const fullAddress = `${data.recepcionNombre || ""} ${data.recepcionDireccion || ""}`.trim();
              const embedUrl = getMapEmbedUrl(data.recepcionMapUrl, fullAddress);
              return embedUrl ? (
                <div className="w-full h-48 rounded-2xl overflow-hidden shadow-sm border border-pink-100 my-4 bg-stone-50 relative">
                  <iframe
                    title={`Ubicación - ${data.recepcionNombre}`}
                    src={embedUrl}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    sandbox="allow-scripts allow-same-origin"
                    allowFullScreen
                  />
                </div>
              ) : null;
            })()}

            {/* Botón estilizado Directions */}
            <a
              href={getMapDirectionsUrl(
                data.recepcionMapUrl,
                `${data.recepcionNombre || ""} ${data.recepcionDireccion || ""}`.trim()
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl text-xs uppercase tracking-widest font-semibold border border-[#5A3E44] text-[#5A3E44] hover:bg-[#5A3E44] hover:text-white transition shadow-sm"
              style={{ fontFamily: template.fontSubheading }}
            >
              <Compass className="w-3.5 h-3.5" />
              Directions / Ver en Mapa
            </a>
          </div>
          )}

          {/* Ceremonia religiosa si existe */}
          {data.mostrarCeremonia !== false && data.ceremoniaNombre && (
            <div
              className="p-5 rounded-2xl border border-pink-100 shadow-sm text-center bg-white/70"
            >
              <p className="text-[10px] uppercase tracking-wider font-semibold text-[#D4A59A]">
                Ceremonia Religiosa / Iglesia
              </p>
              <h4 className="text-xs font-bold text-stone-800 mt-1">
                {data.ceremoniaNombre}
              </h4>
              {data.ceremoniaDireccion && (
                <p className="text-[11px] text-stone-500 mt-0.5">
                  {data.ceremoniaDireccion}
                </p>
              )}

              {(() => {
                const fullCeremonyAddress = `${data.ceremoniaNombre || ""} ${data.ceremoniaDireccion || ""}`.trim();
                const ceremonyEmbedUrl = getMapEmbedUrl(data.ceremoniaMapUrl, fullCeremonyAddress);
                return ceremonyEmbedUrl ? (
                  <div className="w-full h-44 rounded-xl overflow-hidden shadow-sm border border-pink-100 my-3 bg-stone-50 relative">
                    <iframe
                      title={`Ceremonia - ${data.ceremoniaNombre}`}
                      src={ceremonyEmbedUrl}
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      sandbox="allow-scripts allow-same-origin"
                      allowFullScreen
                    />
                  </div>
                ) : null;
              })()}

              <a
                href={getMapDirectionsUrl(
                  data.ceremoniaMapUrl,
                  `${data.ceremoniaNombre || ""} ${data.ceremoniaDireccion || ""}`.trim()
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-2 text-xs uppercase tracking-wider font-semibold text-[#5A3E44] underline underline-offset-4"
              >
                <MapPin className="w-3.5 h-3.5" />
                {isEn ? "View Church Map" : "Ver Mapa Iglesia"}
              </a>
            </div>
          )}
        </section>
        )}

        {/* 9. Línea de Tiempo del Evento (The Program) */}
        {isSectionActive("itinerario") && (
          <TimelineSection items={data.itinerarioJson} template={template} isEn={isEn} />
        )}

        {/* 10. Código de Vestimenta (Dress Code) */}
        {isSectionActive("dressCode") && (
          <section className="px-6 py-6">
          <div
            className="p-6 rounded-3xl border border-pink-100 shadow-sm text-center bg-white/80"
          >
            <span className="text-2xl">👠</span>
            <h3
              className="text-xs uppercase tracking-widest font-bold mt-2 text-[#5A3E44]"
              style={{ fontFamily: template.fontSubheading }}
            >
              {isEn ? "BRING YOUR DANCING SHOES" : "TRAE TUS ZAPATOS DE BAILE"}
            </h3>

            <p
              className="text-xs font-semibold text-[#5A3E44] mt-1 uppercase tracking-wider"
              style={{ fontFamily: template.fontSubheading }}
            >
              {isEn && data.dressCodeTituloEn ? data.dressCodeTituloEn : data.dressCodeTitulo || (isEn ? "DRESS CODE: ELEGANT & FORMAL" : "CÓDIGO DE VESTIMENTA: ELEGANTE Y FORMAL")}
            </p>

            {(() => {
              const note = isEn
                ? data.dressCodeNotaEn || data.dressCodeNota || null
                : data.dressCodeNota || null;
              if (!note) return null;
              return <p className="text-xs text-stone-600 mt-2 leading-relaxed font-light">{note}</p>;
            })()}

            {/* Muestra de colores reservados */}
            {data.coloresReservados && data.coloresReservados.length > 0 && (
              <div className="flex items-center justify-center gap-2 mt-4">
                <span className="text-[10px] uppercase tracking-wider text-stone-400">{isEn ? "Reserved tones:" : "Tonos reservados:"}</span>
                {data.coloresReservados.map((hex, i) => (
                  <div
                    key={i}
                    className="w-5 h-5 rounded-full border border-stone-300 shadow-inner"
                    style={{ backgroundColor: hex }}
                    title={`Color reservado ${hex}`}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
        )}

        {/* 11. Guía de la Celebración (Celebration Guideline) */}
        {isSectionActive("fotoZapatos2") && (
          <section className="px-6 py-4">
          <div
            className="p-6 rounded-3xl border border-pink-100 shadow-sm text-center bg-white/70"
          >
            <span className="text-2xl">🧸</span>
            <h3
              className="text-xs uppercase tracking-widest font-bold mt-1 text-[#5A3E44]"
              style={{ fontFamily: template.fontSubheading }}
            >
              {isEn ? "CELEBRATION GUIDELINE" : "GUÍA DE LA CELEBRACIÓN"}
            </h3>
            <p className="text-xs text-stone-600 mt-2 leading-relaxed font-light px-2">
              {data.celebrationGuideline ||
                (isEn
                  ? "OUR LITTLE GUESTS: We lovingly welcome children to celebrate with us. During special dances and performances, we kindly ask that children remain seated."
                  : "NUESTROS PEQUEÑOS INVITADOS: Recibimos con cariño a los niños. Durante los bailes y presentaciones especiales, les pedimos amablemente que permanezcan sentados.")}
            </p>
          </div>
        </section>
        )}

        {/* 12. Corte de Honor y Agradecimientos (The Court of Honor & Special Thank You) */}
        {tieneCorte && isSectionActive("corteHonor") && (
        <section className="px-6 py-6">
          <div
            className="p-6 rounded-3xl border border-pink-100 shadow-sm text-center bg-white"
          >
            <h3
              className="text-xs uppercase tracking-widest font-bold text-[#5A3E44]"
              style={{ fontFamily: template.fontSubheading }}
            >
              {isEn ? "THE COURT OF HONOR" : "LA CORTE DE HONOR"}
            </h3>

            {/* Main Chambelán */}
            {data.corteHonorJson?.chambelan && (
              <div className="mt-4">
                <p className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">
                  {isEn ? "Main Chambelán" : "Chambelán Principal"}
                </p>
                <p className="text-xs font-bold text-[#5A3E44]">
                  {data.corteHonorJson.chambelan}
                </p>
              </div>
            )}

            {/* Damitas */}
            {data.corteHonorJson?.damas && data.corteHonorJson.damas.length > 0 && (
              <div className="mt-3">
                <p className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">
                  {isEn ? "Damitas" : "Damas"}
                </p>
                <p className="text-xs text-stone-700">
                  {data.corteHonorJson.damas.join(" • ")}
                </p>
              </div>
            )}

            {/* Chambelanes adicionales si existen */}
            {data.corteHonorJson?.chambelanes && data.corteHonorJson.chambelanes.length > 0 && (
              <div className="mt-3">
                <p className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">
                  Chambelanes
                </p>
                <p className="text-xs text-stone-700">
                  {data.corteHonorJson.chambelanes.join(" • ")}
                </p>
              </div>
            )}

            <div className="h-[1px] bg-pink-100 my-4" />

            <h4
              className="text-[11px] uppercase tracking-widest font-bold text-[#5A3E44]"
              style={{ fontFamily: template.fontSubheading }}
            >
              {isEn ? "SPECIAL THANK YOU" : "AGRADECIMIENTO ESPECIAL"}
            </h4>

            {/* Parents */}
            {data.corteHonorJson?.parents && (
              <div className="mt-3">
                <p className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">
                  {isEn ? "Parents" : "Padres"}
                </p>
                <p className="text-xs font-semibold text-stone-700">
                  {data.corteHonorJson.parents}
                </p>
              </div>
            )}

            {/* Padrinos de Honor */}
            {data.corteHonorJson?.padrinos && data.corteHonorJson.padrinos.length > 0 && (
              <div className="mt-3">
                <p className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">
                  {isEn ? "Godparents of Honor" : "Padrinos de Honor"}
                </p>
                <p className="text-xs text-stone-600">
                  {data.corteHonorJson.padrinos.join(" • ")}
                </p>
              </div>
            )}

            <p className="text-[11px] text-stone-500 italic mt-4 font-light">
              {data.corteHonorJson?.mensajeGratitud ||
                (isEn
                  ? "Thank you to our loved ones for your love, generosity and unconditional support in making this dream possible."
                  : "Gracias a nuestros seres queridos por su amor, generosidad y apoyo incondicional para hacer posible este sueño.")}
            </p>
          </div>
        </section>
        )}

        {/* 13. Despedida y Agendar en Calendario (See You Soon!) */}
        <footer className="px-6 pt-6 pb-12 text-center">
          {/* Foto final ajustando el vestido si existe */}
          {data.fotoCierreUrl && (
            <div className="w-56 h-72 mx-auto rounded-3xl overflow-hidden shadow-md mb-6 border-2 border-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.fotoCierreUrl}
                alt="See You Soon"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <Heart className="w-6 h-6 mx-auto mb-2 text-[#D4A59A] animate-pulse" />
          <h3
            className="text-4xl sm:text-5xl font-normal text-[#5A3E44]"
            style={{
              fontFamily: template.fontHeading,
            }}
          >
            {isEn ? "See You Soon!" : "¡Nos vemos pronto!"}
          </h3>
          <p
            className="text-[11px] tracking-widest uppercase text-stone-500 mt-1 mb-6 font-semibold"
            style={{ fontFamily: template.fontSubheading }}
          >
            {isEn ? "WITH LOVE AND GRATITUDE, " : "CON AMOR Y GRATITUD, "}{data.titulo}{isEn ? " - SAVE THE DATE" : " - APARTA LA FECHA"}
          </p>

          {/* Botón de acción: Add to Calendar */}
          <AddToCalendarButton
            titulo={isEn ? `Celebration: ${data.titulo}` : `Celebración: ${data.titulo}`}
            descripcion={isEn ? `Join us in celebrating ${data.titulo} at ${data.recepcionNombre}.` : `Acompáñanos en la celebración de ${data.titulo} en ${data.recepcionNombre}.`}
            ubicacion={`${data.recepcionNombre}, ${data.recepcionDireccion}`}
            fechaEvento={data.fechaEvento}
            template={template}
          />

          <p className="text-[10px] opacity-40 uppercase tracking-widest mt-10">
            Powered by LuminaVite
          </p>
        </footer>
      </main>
    </div>
  );
}
