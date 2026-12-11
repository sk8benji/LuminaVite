/**
 * Textos configurables del Save The Date (títulos + textos de interfaz), ES/EN.
 *
 * FUENTE ÚNICA de los textos que hoy están fijos en el código de los dos
 * templates STD (QuinceRosadoSaveTheDate y CoquettePinkSaveTheDate).
 *
 * Patrón igual que los 9 títulos bilingües (ver save-the-date-table.ts):
 * cada clave es una columna TEXT en la tabla SaveTheDate, creada con
 * ALTER TABLE ... ADD COLUMN IF NOT EXISTS y con el DEFAULT de aquí abajo.
 * NO están en prisma/schema.prisma: se leen/escriben con $queryRaw /
 * $executeRaw. Este archivo NO importa Prisma: lo usan el servidor
 * (save-the-date-table.ts, para los ALTER), los templates (fallbacks) y
 * el editor del admin (valores iniciales del formulario).
 *
 * Reglas de render (las aplican los templates):
 * - TÍTULOS (tituloSobre, heroTitulo, galeriaTitulo, divisorGaleria,
 *   despedida): "" = esa línea no aparece. Se resuelven con ??.
 * - TEXTOS DE INTERFAZ (etiquetas, botones, placeholders, opciones):
 *   "" = vuelve al texto de hoy (nunca se deja un botón sin texto).
 *   Se resuelven con ||.
 * - {nombre} se reemplaza por el nombre de la festejada (ver conNombre).
 */
/** Foto por defecto de la sección "Arreglo" (divisor entre calendario y countdown). */
export const ARREGLO_FOTO_DEFAULT = "/assets/save-the-date/arreglo-flores.jpg";

export const TEXTOS_STD_DEFAULTS = {
  // Sobre (título en script) — igual en ambos idiomas hoy
  tituloSobreEs: "Save the Date",
  tituloSobreEn: "Save the Date",
  // Botón para bajar a los detalles
  verDetallesEs: "Ver detalles",
  verDetallesEn: "View details",
  // Hero de Coquette Pink (título sobre el nombre)
  heroTituloEs: "ACOMPÁÑANOS A CELEBRAR",
  heroTituloEn: "JOIN US TO CELEBRATE",
  // Galería de Coquette Pink
  galeriaTituloEs: "Momentos Capturados",
  galeriaTituloEn: "Captured Moments",
  galeriaPistaEs: "DESLIZA PARA VER MÁS",
  galeriaPistaEn: "SWIPE FOR MORE",
  // Divisor bajo la galería de Coquette Pink (un solo campo, igual en ES y EN)
  divisorGaleria: "SAVE THE DATE",
  // Despedida de Coquette Pink (al final, antes del crédito)
  despedidaEs: "No podemos esperar para celebrar contigo",
  despedidaEn: "We can't wait to celebrate with you",
  // Reproductor de música (Quince Rosado)
  musicaPresionaEs: 'PRESIONA "PLAY"',
  musicaPresionaEn: 'PRESS "PLAY"',
  musicaSonandoEs: "MÚSICA REPRODUCIENDO",
  musicaSonandoEn: "MUSIC PLAYING",
  // Etiquetas de la cuenta regresiva
  etiquetaDiasEs: "Días",
  etiquetaDiasEn: "Days",
  etiquetaHorasEs: "Horas",
  etiquetaHorasEn: "Hours",
  etiquetaMinEs: "Min",
  etiquetaMinEn: "Mins",
  etiquetaSegEs: "Seg",
  etiquetaSegEn: "Secs",
  // Formulario pre-RSVP: opciones de respuesta
  opcionSiEs: "¡Sí asistiré!",
  opcionSiEn: "Will Attend!",
  opcionTalVezEs: "Tal vez",
  opcionTalVezEn: "Maybe",
  opcionNoEs: "No podré",
  opcionNoEn: "Can't Make It",
  // Formulario pre-RSVP: etiquetas de los campos
  etiquetaNombreEs: "Tu Nombre Completo *",
  etiquetaNombreEn: "Full Name *",
  etiquetaTelefonoEs: "Teléfono / WhatsApp",
  etiquetaTelefonoEn: "Phone / WhatsApp",
  etiquetaPasesEs: "Pases Estimados",
  etiquetaPasesEn: "Estimated Guests",
  etiquetaNotaEs: "Nota o mensaje para {nombre}",
  etiquetaNotaEn: "Note or message for {nombre}",
  // Formulario pre-RSVP: placeholders
  placeholderNombreEs: "Ej. Familia Rodríguez o Nombre",
  placeholderNombreEn: "e.g. The Rodriguez Family or Name",
  placeholderNotaEs: "¡Felicidades, te queremos mucho!",
  placeholderNotaEn: "Congratulations, we love you!",
  // Formulario pre-RSVP: botón de envío
  botonEnviarEs: "Confirmar Pre-Registro",
  botonEnviarEn: "Confirm Early RSVP",
  botonEnviandoEs: "Enviando respuesta...",
  botonEnviandoEn: "Sending RSVP...",
  // Formulario pre-RSVP: pantalla de agradecimiento
  graciasTituloEs: "¡Gracias por responder!",
  graciasTituloEn: "Thank you for responding!",
  graciasTextoEs:
    "Registramos tu respuesta. Muy pronto recibirás todos los detalles oficiales de la invitación.",
  graciasTextoEn:
    "We recorded your response. Very soon you will receive official invitation details.",
  // Formulario pre-RSVP: singular/plural del selector de pases
  paseSingularEs: "pase",
  paseSingularEn: "guest",
  pasePluralEs: "pases",
  pasePluralEn: "guests",
  // Descripción del evento de calendario (botones Google / Apple)
  descripcionCalendarioEs: "Reserva la fecha para los quince años de {nombre}.",
  descripcionCalendarioEn: "Save the date for {nombre}'s quinceañera.",
  // Mensaje bajo la pregunta pre-RSVP (EN). El ES es el campo `mensaje`
  // del modelo, que hoy no se renderizaba: mensaje || textoPreRsvp.
  mensajeEn:
    "Please help us confirm your tentative attendance to reserve your spot in advance.",
  // Texto visible de fecha (EN). El ES es el campo `fechaTextoPersonalizada`
  // del modelo, que hoy no se renderizaba.
  fechaTextoPersonalizadaEn: "Friday, September 18, 2026",
  // Textos y fondos adicionales para Save Our Date (y editables por sección)
  subtituloSobreEs: "UN NUEVO CAPÍTULO COMIENZA",
  subtituloSobreEn: "A NEW CHAPTER BEGINS",
  abrirInvitacionEs: "ABRIR INVITACIÓN",
  abrirInvitacionEn: "OPEN INVITATION",
  invitacionFormalEs: "TU INVITACIÓN FORMAL TE ESPERA",
  invitacionFormalEn: "YOUR FORMAL INVITATION AWAITS",
  compartirDireccionEs: "COMPARTIR TU DIRECCIÓN",
  compartirDireccionEn: "SHARE YOUR ADDRESS",
  despedidaLabelEs: "CON AMOR",
  despedidaLabelEn: "WITH LOVE",
  volverArribaEs: "VOLVER ARRIBA",
  volverArribaEn: "GO BACK",
  // Switches adicionales por sección ("true" | "false")
  mostrarHero: "true",
  mostrarRsvp: "true",
  mostrarDespedida: "true",
  // Fondos editables por sección (color hex o URL de imagen)
  bgSobre: "#4A1420",
  bgHero: "#43131E",
  bgGaleria: "#43131E",
  bgCalendario: "#43131E",
  bgArreglo: "#43131E",
  bgContador: "#43131E",
  bgPreRsvp: "#43131E",
  bgDespedida: "",
  bgDespedidaColor: "#24161A",
  bgDespedidaOpacidad: "45",
  bgDespedidaBn: "false",
  // Escala tipográfica global por plantilla ("sm" | "md" | "lg" | "xl")
  fontScaleTitulo: "md",
  fontScaleSubtitulo: "md",
  fontScaleTexto: "md",
  // Fuentes elegidas por plantilla ("" = la default del template, que nunca
  // se borra). fuente*Url solo se llena cuando la fuente es subida (S3);
  // las del catálogo de Google Fonts van sin URL. Ver src/lib/std-fonts.ts.
  fuenteTitulo: "",
  fuenteTituloUrl: "",
  fuenteTexto: "",
  fuenteTextoUrl: "",
  // Colores por categoría ("" = default del template, que se puede volver
  // a escoger limpiando el campo). Formato #RRGGBB.
  colorTitulo: "",
  colorSubtitulo: "",
  colorTexto: "",
  // Textos editables del RSVP como JSON (ver src/lib/rsvp-textos.ts).
  // "" = todos los textos de hoy / heredados de la invitación vinculada.
  rsvpTextosJson: "",
} as const;

export type TextoStdKey = keyof typeof TEXTOS_STD_DEFAULTS;

export const TEXTOS_STD_KEYS = Object.keys(
  TEXTOS_STD_DEFAULTS
) as TextoStdKey[];

/** Todos los textos configurables como campos opcionales (para el `data` de los templates y del editor). */
export type TextosStdData = {
  [K in TextoStdKey]?: string | null;
};

/** Reemplaza {nombre} por el nombre de la festejada (sin regex: split/join). */
export function conNombre(texto: string | null | undefined, nombre: string): string {
  if (!texto) return "";
  return texto.split("{nombre}").join(nombre);
}
