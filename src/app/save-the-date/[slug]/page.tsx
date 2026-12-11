import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import {
  ensureSaveTheDateTables,
  getSaveTheDateArreglo,
  getSaveTheDateFotoSobreAbierto,
  getSaveTheDateTitulos,
} from "@/lib/save-the-date-table";
import { ARREGLO_FOTO_DEFAULT } from "@/lib/save-the-date-textos";
import { TEXTOS_STD_DEFAULTS } from "@/lib/save-the-date-textos";
import QuinceRosadoSaveTheDate from "@/components/save-the-date/QuinceRosadoSaveTheDate";
import CoquettePinkSaveTheDate from "@/components/save-the-date/CoquettePinkSaveTheDate";
import SaveOurDateSaveTheDate from "@/components/save-the-date/SaveOurDateSaveTheDate";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ preview?: string }>;
}

export const DEMO_SAVE_THE_DATE = {
  slug: "demo",
  titulo: "Melissa",
  subtitulo: "Mis Quince Años",
  subtituloEn: "My Sweet Fifteen",
  mensaje:
    "Guarda esta fecha especial en tu calendario. Muy pronto compartiremos todos los detalles y la invitación formal.",
  fechaEvento: new Date("2027-09-18T20:00:00Z"),
  fechaTextoPersonalizada: "Viernes 18 de Septiembre, 2026",
  ciudad: "Los Ángeles, California",
  estiloPlantilla: "QUINCE_ROSADO",
  colorSobre: "#FFE8EE",
  colorSello: "#D4AF37",
  tipoLetra: "SERIF_ELEGANTE",
  fotoPortadaUrl: "/assets/save-the-date/principal.jpeg",
  fotoSobreAbiertoUrl: "/assets/save-the-date/f291897753a9fc56f20003d177749b21.webp",
  galeriaFotosUrls: [
    "/assets/save-the-date/save1.webp",
    "/assets/save-the-date/save2.webp",
    "/assets/save-the-date/save3.webp",
  ],
  musicaUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  musicaTitulo: "A Thousand Years (Instrumental)",
  mostrarSobre: true,
  mostrarGaleria: true,
  mostrarContador: true,
  mostrarCalendario: true,
  mostrarPreRsvp: true,
  textoPreRsvp: "¿Podrás Acompañarnos?",
  telefonoWhatsapp: "18181234567",
  // Títulos bilingües configurables
  tituloCalendarioEs: "RESERVA LA FECHA",
  tituloCalendarioEn: "SAVE THE DATE",
  tituloContadorEs: "Solo Faltan...",
  tituloContadorEn: "Countdown...",
  tituloRsvpEs: "Confirmación Anticipada",
  tituloRsvpEn: "Early RSVP",
  preguntaRsvpEs: "¿Podrás Acompañarnos?",
  preguntaRsvpEn: "Will You Join Us?",
  // Sección "Arreglo": foto divisora entre calendario y countdown.
  arregloFotoUrl: ARREGLO_FOTO_DEFAULT,
  mostrarArreglo: true,
  // Textos configurables ES/EN (ver save-the-date-textos.ts)
  ...TEXTOS_STD_DEFAULTS,
};

export const DEMO_COQUETTE_PINK = {
  slug: "coquette-pink",
  titulo: "Melissa Cardenas",
  subtitulo: "Mis Quince Años",
  subtituloEn: "My Sweet Fifteen",
  mensaje:
    "Guarda esta fecha especial en tu calendario. Muy pronto compartiremos todos los detalles y la invitación formal.",
  fechaEvento: new Date("2027-09-18T20:00:00Z"),
  fechaTextoPersonalizada: "Viernes 18 de Septiembre, 2026",
  ciudad: "Los Ángeles, California",
  estiloPlantilla: "COQUETTE_PINK",
  colorSobre: "#FFE8EE",
  colorSello: "#D4AF37",
  tipoLetra: "SERIF_ELEGANTE",
  fotoPortadaUrl: "/assets/save-the-date/coquette-pink/principal2.jpeg",
  fotoSobreAbiertoUrl: "/assets/save-the-date/coquette-pink/main.jpg",
  galeriaFotosUrls: [
    "/assets/save-the-date/coquette-pink/save1.jpg",
    "/assets/save-the-date/coquette-pink/save2.jpg",
    "/assets/save-the-date/coquette-pink/save3.jpg",
    "/assets/save-the-date/coquette-pink/images2.jpeg",
    "/assets/save-the-date/coquette-pink/images3.jpeg",
  ],
  musicaUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  musicaTitulo: "A Thousand Years (Instrumental)",
  mostrarSobre: true,
  mostrarGaleria: true,
  mostrarContador: true,
  mostrarCalendario: true,
  mostrarPreRsvp: true,
  textoPreRsvp: "¿Podrás Acompañarnos?",
  telefonoWhatsapp: "18181234567",
  tituloCalendarioEs: "RESERVA LA FECHA",
  tituloCalendarioEn: "SAVE THE DATE",
  tituloContadorEs: "Solo Faltan...",
  tituloContadorEn: "Countdown...",
  tituloRsvpEs: "Confirmación Anticipada",
  tituloRsvpEn: "Early RSVP",
  preguntaRsvpEs: "¿Podrás Acompañarnos?",
  preguntaRsvpEn: "Will You Join Us?",
  // Sección "Arreglo": foto divisora entre calendario y countdown.
  arregloFotoUrl: ARREGLO_FOTO_DEFAULT,
  mostrarArreglo: true,
  // Textos configurables ES/EN (ver save-the-date-textos.ts)
  ...TEXTOS_STD_DEFAULTS,
};

export const DEMO_SAVE_OUR_DATE = {
  slug: "save-our-date",
  titulo: "Emma Johnson",
  subtitulo: "Mis Quince Años",
  subtituloEn: "My Sweet Fifteen",
  mensaje:
    "Guarda esta fecha especial en tu calendario. Muy pronto compartiremos todos los detalles y la invitación formal.",
  fechaEvento: new Date("2029-09-20T17:00:00Z"),
  fechaTextoPersonalizada: "Sábado 20 de Septiembre, 2029 · 5:00 PM",
  ciudad: "Cernobbio, Lake Como, Italy",
  estiloPlantilla: "SAVE_OUR_DATE",
  colorSobre: "#4A1420",
  colorSello: "#C5A059",
  tipoLetra: "Cormorant Garamond",
  fotoPortadaUrl: "/assets/save-the-date/save-our-date/hero-couple.jpg",
  fotoSobreAbiertoUrl: "/assets/save-the-date/save-our-date/hero-couple.jpg",
  galeriaFotosUrls: [
    "/assets/save-the-date/save-our-date/hero-couple.jpg",
    "/assets/save-the-date/save-our-date/arreglo-couple.jpg",
    "/assets/save-the-date/coquette-pink/save1.jpg",
  ],
  musicaUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  musicaTitulo: "A Thousand Years (Instrumental)",
  mostrarSobre: true,
  mostrarGaleria: true,
  mostrarContador: true,
  mostrarCalendario: true,
  mostrarPreRsvp: true,
  textoPreRsvp: "¿Podrás Acompañarnos?",
  telefonoWhatsapp: "18181234567",
  tituloCalendarioEs: "RESERVA LA FECHA",
  tituloCalendarioEn: "SAVE OUR DATE",
  tituloContadorEs: "Esperamos verte ahí",
  tituloContadorEn: "We hope to see you there",
  tituloRsvpEs: "Confirmación Anticipada",
  tituloRsvpEn: "Early RSVP",
  preguntaRsvpEs: "¿Podrás Acompañarnos?",
  preguntaRsvpEn: "Will You Join Us?",
  arregloFotoUrl: "/assets/save-the-date/save-our-date/arreglo-couple.jpg",
  mostrarArreglo: true,
  ...TEXTOS_STD_DEFAULTS,
  bgDespedida: "/assets/save-the-date/save-our-date/arreglo-couple.jpg",
  fechaTextoPersonalizadaEn: "Saturday, Sep 20, 2029 · at Five in the Afternoon",
  tituloSobreEs: "Save Our Date",
  tituloSobreEn: "Save Our Date",
  heroTituloEs: "ACOMPÁÑANOS A CELEBRAR",
  heroTituloEn: "JOIN US TO CELEBRATE",
  despedidaEs: "Emma Johnson",
  despedidaEn: "Emma Johnson",
};

async function getSaveTheDateData(rawSlug: string) {
  const cleanSlug = decodeURIComponent(rawSlug || "").trim().toLowerCase();
  if (!cleanSlug) return null;

  if (
    cleanSlug === "save-our-date" ||
    cleanSlug === "demo-save-our-date" ||
    cleanSlug === "save-the-date-save-our-date"
  ) {
    return DEMO_SAVE_OUR_DATE;
  }

  if (
    cleanSlug === "coquette-pink" ||
    cleanSlug === "demo-coquette-pink" ||
    cleanSlug === "save-the-date-coquette-pink"
  ) {
    return DEMO_COQUETTE_PINK;
  }

  if (cleanSlug === "demo" || cleanSlug === "demo-quinceanera") {
    return DEMO_SAVE_THE_DATE;
  }

  try {
    await ensureSaveTheDateTables();
    const item = await prisma.saveTheDate.findUnique({
      where: { slug: cleanSlug },
      include: {
        evento: {
          select: {
            id: true,
            slug: true,
            titulo: true,
            telefonoWhatsappRsvp: true,
            // Ajustes RSVP: el STD toma lo que está en la invitación
            // principal (misma modalidad, títulos, fecha límite, pases...).
            modalidadRsvp: true,
            maxPasesPorInvitado: true,
            permitirConfirmacionTelefono: true,
            fechaLimiteRsvp: true,
            rsvpFechaLimite: true,
            rsvpFechaLimiteEn: true,
            rsvpTitulo: true,
            rsvpTituloEn: true,
            rsvpSubtitulo: true,
            rsvpSubtituloEn: true,
            rsvpTelefonoTitulo: true,
            rsvpTelefonoTituloEn: true,
            ceremoniaMapUrl: true,
            recepcionMapUrl: true,
          },
        },
      },
    });

    if (item && item.activo) {
      // Los títulos bilingües viven en columnas que Prisma no conoce
      // (ver save-the-date-table.ts): sin esta lectura siempre caían
      // al default del demo aunque el admin los hubiera guardado.
      const titulos = await getSaveTheDateTitulos(item.id);
      const fotoSobreAbierto = await getSaveTheDateFotoSobreAbierto(item.id);
      const arreglo = await getSaveTheDateArreglo(item.id);
      // Incrementar contador de forma asíncrona
      prisma.saveTheDate
        .update({
          where: { id: item.id },
          data: { vistasContador: { increment: 1 } },
        })
        .catch(() => {});

      const demoFallback =
        item.estiloPlantilla === "SAVE_OUR_DATE"
          ? DEMO_SAVE_OUR_DATE
          : item.estiloPlantilla === "COQUETTE_PINK"
            ? DEMO_COQUETTE_PINK
            : DEMO_SAVE_THE_DATE;

      return {
        // Todos los textos configurables tal cual vienen de la DB ("" se
        // preserva: los templates lo usan para ocultar títulos). Las 9
        // líneas explícitas de abajo mantienen su fallback || demoFallback.
        ...titulos,
        slug: item.slug,
        titulo: item.titulo,
        subtitulo: item.subtitulo,
        mensaje: item.mensaje,
        fechaEvento: item.fechaEvento,
        fechaTextoPersonalizada: item.fechaTextoPersonalizada,
        ciudad: item.ciudad,
        estiloPlantilla: item.estiloPlantilla,
        colorSobre: item.colorSobre,
        colorSello: item.colorSello,
        tipoLetra: item.tipoLetra,
        fotoPortadaUrl: item.fotoPortadaUrl,
        fotoSobreAbiertoUrl: fotoSobreAbierto || demoFallback.fotoSobreAbiertoUrl,
        arregloFotoUrl:
          item.estiloPlantilla === "SAVE_OUR_DATE" &&
          (!arreglo.fotoUrl || arreglo.fotoUrl === ARREGLO_FOTO_DEFAULT)
            ? "/assets/save-the-date/save-our-date/arreglo-couple.jpg"
            : (arreglo.fotoUrl ?? ARREGLO_FOTO_DEFAULT),
        mostrarArreglo: arreglo.mostrar,
        galeriaFotosUrls: Array.isArray(item.galeriaFotosUrls) && item.galeriaFotosUrls.length > 0
          ? item.galeriaFotosUrls
          : demoFallback.galeriaFotosUrls,
        musicaUrl: item.musicaUrl,
        musicaTitulo: item.musicaTitulo,
        mostrarSobre: item.mostrarSobre,
        mostrarGaleria: item.mostrarGaleria,
        mostrarContador: item.mostrarContador,
        mostrarCalendario: item.mostrarCalendario,
        mostrarPreRsvp: item.mostrarPreRsvp,
        textoPreRsvp: item.textoPreRsvp || "¿Podrás Acompañarnos?",
        // Teléfono para confirmar por teléfono: manda el de la invitación
        // vinculada; el propio del STD solo es respaldo (sin invitación
        // vinculada, o si la invitación no tiene número).
        telefonoWhatsapp:
          item.evento?.telefonoWhatsappRsvp || item.telefonoWhatsapp || null,
        // Slug del evento vinculado: el STD muestra el mismo formulario
        // RSVP de la invitación principal (sin evento no hay formulario).
        eventoSlug: item.evento?.slug ?? null,
        // Ajustes RSVP del evento vinculado (lo que está en la invitación).
        eventoModalidadRsvp: item.evento?.modalidadRsvp ?? null,
        eventoMaxPases: item.evento?.maxPasesPorInvitado ?? null,
        eventoPermitirTelefono: item.evento?.permitirConfirmacionTelefono ?? null,
        eventoFechaLimiteRsvp: item.evento?.fechaLimiteRsvp ?? null,
        eventoRsvpFechaLimite: item.evento?.rsvpFechaLimite ?? null,
        eventoRsvpFechaLimiteEn: item.evento?.rsvpFechaLimiteEn ?? null,
        eventoRsvpTitulo: item.evento?.rsvpTitulo ?? null,
        eventoRsvpTituloEn: item.evento?.rsvpTituloEn ?? null,
        eventoRsvpSubtitulo: item.evento?.rsvpSubtitulo ?? null,
        eventoRsvpSubtituloEn: item.evento?.rsvpSubtituloEn ?? null,
        eventoRsvpTelefonoTitulo: item.evento?.rsvpTelefonoTitulo ?? null,
        eventoRsvpTelefonoTituloEn: item.evento?.rsvpTelefonoTituloEn ?? null,
        eventoCeremoniaMapUrl: item.evento?.ceremoniaMapUrl ?? null,
        eventoRecepcionMapUrl: item.evento?.recepcionMapUrl ?? null,
        tituloCalendarioEs: titulos.tituloCalendarioEs || DEMO_SAVE_THE_DATE.tituloCalendarioEs,
        tituloCalendarioEn: titulos.tituloCalendarioEn || DEMO_SAVE_THE_DATE.tituloCalendarioEn,
        tituloContadorEs: titulos.tituloContadorEs || DEMO_SAVE_THE_DATE.tituloContadorEs,
        tituloContadorEn: titulos.tituloContadorEn || DEMO_SAVE_THE_DATE.tituloContadorEn,
        tituloRsvpEs: titulos.tituloRsvpEs || DEMO_SAVE_THE_DATE.tituloRsvpEs,
        tituloRsvpEn: titulos.tituloRsvpEn || DEMO_SAVE_THE_DATE.tituloRsvpEn,
        preguntaRsvpEs: titulos.preguntaRsvpEs || item.textoPreRsvp || DEMO_SAVE_THE_DATE.preguntaRsvpEs,
        preguntaRsvpEn: titulos.preguntaRsvpEn || DEMO_SAVE_THE_DATE.preguntaRsvpEn,
        subtituloEn: titulos.subtituloEn || DEMO_SAVE_THE_DATE.subtituloEn,
      };
    }
  } catch (error) {
    console.error("Error fetching SaveTheDate by slug:", error);
  }

  // Si no está en SaveTheDate pero se guardó en MasterTemplate (tab Templates del Admin)
  try {
    const isDemo = cleanSlug === "demo" || cleanSlug === "demo-quinceanera";
    const masterTpl = await (prisma as any).masterTemplate?.findFirst({
      where: {
        OR: [
          { slug: cleanSlug },
          { slug: `save-the-date-${cleanSlug}` },
          isDemo ? { slug: "save-the-date-quince-rosado" } : { id: "none" },
        ],
      },
    });

    if (masterTpl) {
      const extra = (masterTpl.configExtra as any) || {};
      // Evento vinculado (opcional): el STD muestra el mismo formulario RSVP
      // de la invitación principal (misma lista, mismo dashboard). El slug se
      // guarda en configExtra.eventoSlug desde el editor de plantillas
      // (TemplatesManager, sección RSVP). Sin evento vinculado no hay
      // formulario, igual que un STD sin vincular en el editor STD.
      let eventoVinculado: any = null;
      const eventoSlugExtra =
        typeof extra.eventoSlug === "string" ? extra.eventoSlug.trim().toLowerCase() : "";
      if (eventoSlugExtra) {
        try {
          eventoVinculado = await prisma.evento.findUnique({
            where: { slug: eventoSlugExtra },
            select: {
              slug: true,
              telefonoWhatsappRsvp: true,
              modalidadRsvp: true,
              maxPasesPorInvitado: true,
              permitirConfirmacionTelefono: true,
              fechaLimiteRsvp: true,
              rsvpFechaLimite: true,
              rsvpFechaLimiteEn: true,
              rsvpTitulo: true,
              rsvpTituloEn: true,
              rsvpSubtitulo: true,
              rsvpSubtituloEn: true,
              rsvpTelefonoTitulo: true,
              rsvpTelefonoTituloEn: true,
              ceremoniaMapUrl: true,
              recepcionMapUrl: true,
            },
          });
        } catch {
          eventoVinculado = null;
        }
      }
      const galeria = extra.galeriaFotosUrls || [
        masterTpl.fotoInfanciaUrl,
        masterTpl.fotoActualUrl,
        masterTpl.fotoCierreUrl,
      ].filter(Boolean);

      return {
        slug: cleanSlug,
        titulo: masterTpl.titulo || DEMO_SAVE_THE_DATE.titulo,
        subtitulo: masterTpl.subtitulo || DEMO_SAVE_THE_DATE.subtitulo,
        mensaje: masterTpl.frasePersonalizada || extra.mensaje || DEMO_SAVE_THE_DATE.mensaje,
        fechaEvento: extra.fechaEvento ? new Date(extra.fechaEvento) : DEMO_SAVE_THE_DATE.fechaEvento,
        fechaTextoPersonalizada: masterTpl.fechaTextoPersonalizada || DEMO_SAVE_THE_DATE.fechaTextoPersonalizada,
        ciudad: extra.ciudad || masterTpl.fechaPlacaLugar || DEMO_SAVE_THE_DATE.ciudad,
        estiloPlantilla: masterTpl.estiloPlantilla || "QUINCE_ROSADO",
        colorSobre: masterTpl.colorSobre || DEMO_SAVE_THE_DATE.colorSobre,
        colorSello: masterTpl.colorSello || DEMO_SAVE_THE_DATE.colorSello,
        tipoLetra: masterTpl.tipoLetra || "Cinzel",
        fotoPortadaUrl: masterTpl.fotoPortadaUrl || DEMO_SAVE_THE_DATE.fotoPortadaUrl,
        fotoSobreAbiertoUrl: extra.fotoSobreAbiertoUrl || DEMO_SAVE_THE_DATE.fotoSobreAbiertoUrl,
        galeriaFotosUrls: galeria.length > 0 ? galeria : DEMO_SAVE_THE_DATE.galeriaFotosUrls,
        musicaUrl: masterTpl.musicaUrl || DEMO_SAVE_THE_DATE.musicaUrl,
        musicaTitulo: masterTpl.musicaTitulo || DEMO_SAVE_THE_DATE.musicaTitulo,
        mostrarSobre: extra.mostrarSobre !== undefined ? extra.mostrarSobre : true,
        mostrarGaleria: extra.mostrarGaleria !== undefined ? extra.mostrarGaleria : true,
        mostrarContador: extra.mostrarContador !== undefined ? extra.mostrarContador : true,
        mostrarCalendario: extra.mostrarCalendario !== undefined ? extra.mostrarCalendario : true,
        mostrarPreRsvp: extra.mostrarPreRsvp !== undefined ? extra.mostrarPreRsvp : true,
        textoPreRsvp: extra.textoPreRsvp || DEMO_SAVE_THE_DATE.textoPreRsvp,
        // Teléfono para confirmar por teléfono: manda el de la invitación
        // vinculada; el propio del STD solo es respaldo.
        telefonoWhatsapp:
          eventoVinculado?.telefonoWhatsappRsvp ||
          extra.telefonoWhatsapp ||
          DEMO_SAVE_THE_DATE.telefonoWhatsapp,
        // Slug del evento vinculado: el STD muestra el mismo formulario
        // RSVP de la invitación principal (sin evento no hay formulario).
        eventoSlug: eventoVinculado?.slug ?? null,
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
        tituloCalendarioEs: extra.tituloCalendarioEs || DEMO_SAVE_THE_DATE.tituloCalendarioEs,
        tituloCalendarioEn: extra.tituloCalendarioEn || DEMO_SAVE_THE_DATE.tituloCalendarioEn,
        tituloContadorEs: extra.tituloContadorEs || DEMO_SAVE_THE_DATE.tituloContadorEs,
        tituloContadorEn: extra.tituloContadorEn || DEMO_SAVE_THE_DATE.tituloContadorEn,
        tituloRsvpEs: extra.tituloRsvpEs || DEMO_SAVE_THE_DATE.tituloRsvpEs,
        tituloRsvpEn: extra.tituloRsvpEn || DEMO_SAVE_THE_DATE.tituloRsvpEn,
        preguntaRsvpEs: extra.preguntaRsvpEs || extra.textoPreRsvp || DEMO_SAVE_THE_DATE.preguntaRsvpEs,
        preguntaRsvpEn: extra.preguntaRsvpEn || DEMO_SAVE_THE_DATE.preguntaRsvpEn,
        subtituloEn: extra.subtituloEn || DEMO_SAVE_THE_DATE.subtituloEn,
        // Fuentes elegidas en el editor de plantillas ("" = default del
        // template). Viajan en configExtra como el resto de textos.
        fuenteTitulo: extra.fuenteTitulo || "",
        fuenteTituloUrl: extra.fuenteTituloUrl || "",
        fuenteTexto: extra.fuenteTexto || "",
        fuenteTextoUrl: extra.fuenteTextoUrl || "",
        // Escala tipográfica global (igual que los textos del STD normal)
        fontScaleTitulo: extra.fontScaleTitulo || "md",
        fontScaleSubtitulo: extra.fontScaleSubtitulo || "md",
        fontScaleTexto: extra.fontScaleTexto || "md",
        // Colores por categoría ("" = default del template)
        colorTitulo: extra.colorTitulo || "",
        colorSubtitulo: extra.colorSubtitulo || "",
        colorTexto: extra.colorTexto || "",
        // Textos editables del RSVP (JSON, "" = textos de hoy)
        rsvpTextosJson: extra.rsvpTextosJson || "",
      };
    }
  } catch (mTplErr) {
    console.error("Error reading masterTemplate fallback for save the date:", mTplErr);
  }

  // Fallback a demo si el slug incluye 'demo'
  if (cleanSlug.includes("demo")) {
    return DEMO_SAVE_THE_DATE;
  }

  return null;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const data = await getSaveTheDateData(resolvedParams.slug);

  if (!data) {
    return {
      title: "Save The Date | Click & Love",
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

  const title = `Save The Date - ${data.titulo}`;
  const description =
    data.subtitulo ||
    `Reserva la fecha para la gran celebración de ${data.titulo}.`;
  const image = data.fotoPortadaUrl || "/images/og-default.jpg";

  return {
    title,
    description,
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
    openGraph: {
      title,
      description,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: data.titulo,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function SaveTheDatePage({
  params,
  searchParams,
}: PageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const data = await getSaveTheDateData(resolvedParams.slug);

  if (!data) {
    notFound();
  }

  const skipIntro = resolvedSearchParams?.preview === "true";

  // Dispatcher según estilo o slug
  if (
    data.estiloPlantilla === "SAVE_OUR_DATE" ||
    resolvedParams.slug.toLowerCase().includes("save-our-date")
  ) {
    return <SaveOurDateSaveTheDate data={data} skipIntro={skipIntro} />;
  }

  if (
    data.estiloPlantilla === "COQUETTE_PINK" ||
    resolvedParams.slug.toLowerCase().includes("coquette")
  ) {
    return <CoquettePinkSaveTheDate data={data} skipIntro={skipIntro} />;
  }

  return <QuinceRosadoSaveTheDate data={data} skipIntro={skipIntro} />;
}
