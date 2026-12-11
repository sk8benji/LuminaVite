// Textos editables del formulario RSVP (regla de Abraham, 11 dic 2026):
// el formulario y los datos son SIEMPRE los mismos (lista de invitados y
// dashboard de la invitación vinculada), pero TODOS los textos visibles se
// pueden cambiar por template, en español e inglés. Vacío = texto de hoy
// (o el heredado de la invitación en título/subtítulo/fecha límite/teléfono).
// Todo template nuevo nace con esta regla: DynamicRsvpForm + estos textos.
//
// Los overrides se guardan como JSON en el campo rsvpTextosJson del STD
// (o configExtra en la plantilla madre): { "titulo": {"es": "...", "en": "..."} }
// En las invitaciones van en configPlantilla.rsvpTextosJson (editor de
// invitaciones, Sección 4 RSVP, bajo el texto del botón).

export const RSVP_TEXTO_GRUPOS = [
  {
    id: "encabezado",
    titulo: "Encabezado",
    claves: [
      { key: "titulo", label: "Título (etiqueta superior)" },
      { key: "subtitulo", label: "Subtítulo (en script)" },
      {
        key: "deadline",
        label: "Texto de fecha límite",
        ayuda: "Vacío = automático según la fecha límite de la invitación.",
      },
      { key: "telefonoTitulo", label: "Título confirmar por teléfono" },
    ],
  },
  {
    id: "formulario",
    titulo: "Formulario",
    claves: [
      { key: "encabezado", label: "Encabezado del formulario" },
      { key: "ayuda", label: "Texto de ayuda" },
      { key: "nombreLabel", label: "Etiqueta nombre" },
      { key: "nombrePlaceholder", label: "Ejemplo en el campo nombre" },
      { key: "telefonoLabel", label: "Etiqueta teléfono (SMS)" },
      { key: "emailLabel", label: "Etiqueta correo" },
      { key: "telefonoAyuda", label: "Ayuda bajo el teléfono" },
      { key: "emailAyuda", label: "Ayuda bajo el correo" },
      { key: "pasesLabel", label: "Etiqueta número de pases" },
      { key: "paseSingular", label: "Pase (singular)" },
      { key: "pasesPlural", label: "Pases (plural)" },
      { key: "atencion", label: "Título del aviso de error" },
      { key: "confirmando", label: "Botón mientras confirma" },
      { key: "llamar", label: "Botón llamar" },
    ],
  },
  {
    id: "busqueda",
    titulo: "Búsqueda de invitado (lista oficial)",
    claves: [
      { key: "buscarLabel", label: "Etiqueta buscar nombre" },
      { key: "buscarPlaceholder", label: "Ejemplo en el buscador" },
      { key: "buscarAyuda", label: "Ayuda del buscador" },
      { key: "resultados", label: "Resultados encontrados" },
      { key: "paseAsignadoSingular", label: "Pase asignado (singular)" },
      { key: "pasesAsignadosPlural", label: "Pases asignados (plural)" },
      { key: "noLista", label: "No está en la lista" },
      { key: "noListaAyuda", label: "Ayuda: no está en la lista" },
      { key: "noEncuentras", label: "¿No encuentras tu nombre?" },
      { key: "noEncuentrasAyuda", label: "Ayuda: regístrate aquí" },
      { key: "ctaBuscar", label: "Botón confirmar (desde búsqueda)" },
      { key: "cambiarInvitado", label: "Buscar otro invitado" },
      { key: "hola", label: "Saludo al invitado" },
      {
        key: "pasesAsignados",
        label: "Pases asignados al invitado",
        ayuda: "Usa {n} para el número de pases.",
      },
      {
        key: "pasesAsignadosSingular",
        label: "Pases asignados (un solo pase)",
        ayuda: "Usa {n} para el número de pases.",
      },
      { key: "preguntaAsistencia", label: "Pregunta de asistencia" },
      { key: "siAsistire", label: "Opción sí asistiré" },
      { key: "noPodre", label: "Opción no podré" },
      { key: "personasLabel", label: "Etiqueta personas que asistirán" },
      { key: "personaSingular", label: "Persona / pase (singular)" },
      { key: "personasPlural", label: "Personas / pases (plural)" },
      { key: "mensajeLabel", label: "Etiqueta mensaje a los anfitriones" },
      { key: "mensajePlaceholder", label: "Ejemplo en el mensaje" },
      { key: "guardando", label: "Botón mientras guarda" },
      { key: "enviarRespuesta", label: "Botón enviar respuesta (no asiste)" },
      { key: "volverBuscar", label: "Volver a buscar" },
    ],
  },
  {
    id: "exito",
    titulo: "Confirmación registrada",
    claves: [
      { key: "exitoTitulo", label: "Título de éxito" },
      {
        key: "pasesConfirmados",
        label: "Pases confirmados",
        ayuda: "Usa {n} para el número de pases.",
      },
      {
        key: "pasesConfirmadosParcial",
        label: "Pases confirmados (parcial)",
        ayuda: "Usa {n} confirmados y {max} asignados.",
      },
      { key: "exitoSi", label: "Texto si asiste" },
      { key: "exitoGracias", label: "Texto si no asiste" },
      { key: "exitoNo", label: "Texto extra si no asiste" },
      { key: "mapaMisa", label: "Botón cómo llegar a la misa" },
      { key: "mapaSalon", label: "Botón cómo llegar al salón" },
      { key: "mapaGenerico", label: "Botón cómo llegar (genérico)" },
      { key: "mapaCeremonia", label: "Botón cómo llegar a la ceremonia" },
      { key: "agregarCalendario", label: "Botón agregar al calendario" },
      { key: "compartirSms", label: "Botón compartir por SMS" },
      { key: "modificarOtro", label: "Modificar o confirmar otro invitado" },
    ],
  },
] as const;

export type RsvpTextoKey =
  (typeof RSVP_TEXTO_GRUPOS)[number]["claves"][number]["key"];

export type RsvpTextosOverrides = Partial<
  Record<RsvpTextoKey, { es?: string; en?: string }>
>;

// Textos de hoy (los que muestra el formulario sin overrides). El editor los
// usa como placeholder; DynamicRsvpForm como respaldo.
export const RSVP_TEXTOS_DEFAULTS: Record<
  RsvpTextoKey,
  { es: string; en: string }
> = {
  titulo: { es: "CONFIRMA TU ASISTENCIA", en: "WILL YOU JOIN US?" },
  subtitulo: { es: "Nuestra Celebración", en: "Our Celebration" },
  deadline: {
    es: "Favor de confirmar antes de la fecha límite",
    en: "Please confirm before the deadline",
  },
  telefonoTitulo: {
    es: "¿Prefieres confirmar por teléfono?",
    en: "Prefer to RSVP by phone?",
  },
  encabezado: { es: "Confirmación de Asistencia", en: "Guest Confirmation" },
  ayuda: {
    es: "Completa tus datos para confirmar tu asistencia y asegurar tus pases.",
    en: "Enter your details to secure your passes and confirm your attendance.",
  },
  nombreLabel: { es: "Nombre Completo o Familia *", en: "Full Name / Family *" },
  nombrePlaceholder: {
    es: "Ej. Familia Rodríguez o María López",
    en: "e.g. Rodriguez Family or John Doe",
  },
  telefonoLabel: {
    es: "MÓVIL PARA RECIBIR TUS PASES POR SMS *",
    en: "MOBILE NUMBER TO RECEIVE YOUR PASSES VIA SMS *",
  },
  emailLabel: {
    es: "CORREO ELECTRÓNICO PARA RECIBIR TUS PASES *",
    en: "EMAIL TO RECEIVE YOUR PASSES *",
  },
  telefonoAyuda: {
    es: "Te enviaremos los detalles de tu acceso y ubicación por mensaje de texto.",
    en: "We'll send your access details and location via text message.",
  },
  emailAyuda: {
    es: "Te enviaremos los detalles de tu acceso y ubicación por email.",
    en: "We'll send your access details and location via email.",
  },
  pasesLabel: { es: "Número de Pases", en: "Number of Passes" },
  paseSingular: { es: "Pase", en: "Pass" },
  pasesPlural: { es: "Pases", en: "Passes" },
  atencion: { es: "Atención", en: "Notice" },
  confirmando: { es: "CONFIRMANDO...", en: "CONFIRMING..." },
  llamar: { es: "Llamar", en: "Call" },
  buscarLabel: {
    es: "Escribe tu nombre o apellido:",
    en: "Find your name on the guest list:",
  },
  buscarPlaceholder: {
    es: "Ej. Familia Rodríguez o María...",
    en: "e.g. Rodriguez Family or Maria...",
  },
  buscarAyuda: {
    es: "Escribe al menos 3 letras para buscar tu pase.",
    en: "Type at least 3 characters to search.",
  },
  resultados: { es: "Resultados encontrados:", en: "Matching Guests Found:" },
  paseAsignadoSingular: { es: "Pase asignado", en: "Pass" },
  pasesAsignadosPlural: { es: "Pases asignados", en: "Passes" },
  noLista: {
    es: "No estás en la lista oficial.",
    en: "You are not on the official guest list.",
  },
  noListaAyuda: {
    es: "Por favor contacta directamente a los anfitriones.",
    en: "Contact the hosts to request your passes.",
  },
  noEncuentras: {
    es: "¿No encuentras tu nombre en la lista?",
    en: "Can't find your name?",
  },
  noEncuentrasAyuda: {
    es: "Regístrate aquí para confirmar tu asistencia a la celebración.",
    en: "Register here to confirm your attendance.",
  },
  ctaBuscar: { es: "Confirmar Asistencia", en: "Confirm RSVP" },
  cambiarInvitado: { es: "Buscar otro invitado", en: "Change guest" },
  hola: { es: "Hola,", en: "Welcome," },
  pasesAsignados: {
    es: "Tienes hasta {n} pases asignados.",
    en: "You have {n} allotted pass(es).",
  },
  pasesAsignadosSingular: {
    es: "Tienes hasta {n} pase asignado.",
    en: "You have {n} allotted pass(es).",
  },
  preguntaAsistencia: { es: "¿Podrás acompañarnos?", en: "¿Will you attend?" },
  siAsistire: { es: "Sí, asistiré", en: "Yes, I will attend" },
  noPodre: { es: "No podré asistir", en: "Cannot attend" },
  personasLabel: {
    es: "Número de personas que asistirán:",
    en: "Confirmed Guests / Passes:",
  },
  personaSingular: { es: "Persona / Pase", en: "Person / Pass" },
  personasPlural: { es: "Personas / Pases", en: "Persons / Passes" },
  mensajeLabel: {
    es: "Mensaje para los anfitriones (Opcional):",
    en: "Message for the hosts (Optional):",
  },
  mensajePlaceholder: {
    es: "¡Les deseamos lo mejor en este gran día! No podremos ir por...",
    en: "Wishing you the absolute best on this special day!",
  },
  guardando: { es: "Guardando...", en: "Confirming..." },
  enviarRespuesta: { es: "Enviar Respuesta", en: "Send Response" },
  volverBuscar: { es: "Volver a buscar", en: "Back to search" },
  exitoTitulo: {
    es: "¡Confirmación registrada con éxito!",
    en: "RSVP Confirmed Successfully!",
  },
  pasesConfirmados: { es: "Pases confirmados: {n}", en: "Confirmed passes: {n}" },
  pasesConfirmadosParcial: {
    es: "Confirmaste {n} de tus {max} pases",
    en: "You confirmed {n} of your {max} passes",
  },
  exitoSi: {
    es: "¡Te esperamos con muchísima emoción!",
    en: "We can't wait to celebrate with you!",
  },
  exitoGracias: { es: "Gracias por avisarnos.", en: "Thank you for letting us know." },
  exitoNo: {
    es: "Te extrañaremos en esta gran celebración.",
    en: "You will be dearly missed in our hearts.",
  },
  mapaMisa: { es: "⛪ Cómo llegar a la Misa", en: "⛪ Church / Ceremony Directions" },
  mapaSalon: { es: "🏰 Cómo llegar al Salón", en: "🏰 Reception / Hall Directions" },
  mapaGenerico: {
    es: "Cómo llegar (Google Maps)",
    en: "Directions (Google Maps)",
  },
  mapaCeremonia: {
    es: "Cómo llegar a la Ceremonia",
    en: "Ceremony Directions (Google Maps)",
  },
  agregarCalendario: { es: "Agregar al Calendario", en: "Add to Calendar" },
  compartirSms: {
    es: "Compartir Confirmación por SMS",
    en: "Share Confirmation via SMS",
  },
  modificarOtro: {
    es: "Modificar o confirmar otro invitado",
    en: "Modify or confirm another guest",
  },
};

export function parseRsvpTextos(
  json: string | null | undefined,
): RsvpTextosOverrides {
  if (!json || typeof json !== "string") return {};
  try {
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as RsvpTextosOverrides;
  } catch {
    return {};
  }
}

/** Texto final: override del template o el de hoy. */
export function rsvpTexto(
  overrides: RsvpTextosOverrides | undefined,
  key: RsvpTextoKey,
  isEn: boolean,
): string {
  const o = overrides?.[key];
  const custom = isEn ? o?.en : o?.es;
  if (custom && custom.trim()) return custom;
  return isEn ? RSVP_TEXTOS_DEFAULTS[key].en : RSVP_TEXTOS_DEFAULTS[key].es;
}

interface RsvpEncabezadoHeredado {
  rsvpTitulo?: string | null;
  rsvpTituloEn?: string | null;
  rsvpSubtitulo?: string | null;
  rsvpSubtituloEn?: string | null;
  rsvpTelefonoTitulo?: string | null;
  rsvpTelefonoTituloEn?: string | null;
}

/**
 * Núcleo compartido STD/invitación: encabezado + textos para
 * DynamicRsvpForm. Prioridad: texto del editor de textos > campo actual
 * (heredado) > default del formulario. Sin overrides devuelve exactamente
 * los valores heredados (incluido "" = línea oculta), así que sin tocar
 * nada la tarjeta se ve igual que hoy.
 */
function rsvpPropsBase(
  textos: RsvpTextosOverrides,
  heredado: RsvpEncabezadoHeredado,
  deadlineCalculadoEs: string | null | undefined,
  deadlineCalculadoEn: string | null | undefined,
  encabezadoOculto: boolean,
) {
  const pick = (
    key: RsvpTextoKey,
    lang: "es" | "en",
    valorHeredado: string | null | undefined,
  ): string | null | undefined => {
    const custom = textos[key]?.[lang];
    if (custom && custom.trim()) return custom;
    return valorHeredado;
  };
  return {
    textos,
    // Diseño del template (Gatsby/Gypsy: su tarjeta ya dice "RSVP"):
    // título/subtítulo quedan ocultos aunque haya override; los textos
    // del cuerpo del formulario sí aplican vía `textos`.
    rsvpTitulo: encabezadoOculto
      ? ""
      : pick("titulo", "es", heredado.rsvpTitulo),
    rsvpTituloEn: encabezadoOculto
      ? ""
      : pick("titulo", "en", heredado.rsvpTituloEn),
    rsvpSubtitulo: encabezadoOculto
      ? ""
      : pick("subtitulo", "es", heredado.rsvpSubtitulo),
    rsvpSubtituloEn: encabezadoOculto
      ? ""
      : pick("subtitulo", "en", heredado.rsvpSubtituloEn),
    rsvpTelefonoTitulo: pick(
      "telefonoTitulo",
      "es",
      heredado.rsvpTelefonoTitulo,
    ),
    rsvpTelefonoTituloEn: pick(
      "telefonoTitulo",
      "en",
      heredado.rsvpTelefonoTituloEn,
    ),
    deadlineText:
      (textos.deadline?.es?.trim() ? textos.deadline.es : null) ??
      deadlineCalculadoEs ??
      undefined,
    deadlineTextEn:
      (textos.deadline?.en?.trim() ? textos.deadline.en : null) ??
      deadlineCalculadoEn ??
      undefined,
  };
}

/**
 * Props de encabezado + textos para DynamicRsvpForm desde los datos del STD.
 * Prioridad: texto del STD > heredado de la invitación vinculada > default
 * del formulario. Los datos (lista/dashboard) no cambian: solo textos.
 */
export function rsvpPropsDesdeStd(
  data: {
    rsvpTextosJson?: string | null;
    eventoRsvpTitulo?: string | null;
    eventoRsvpTituloEn?: string | null;
    eventoRsvpSubtitulo?: string | null;
    eventoRsvpSubtituloEn?: string | null;
    eventoRsvpTelefonoTitulo?: string | null;
    eventoRsvpTelefonoTituloEn?: string | null;
  },
  deadlineCalculadoEs: string | null | undefined,
  deadlineCalculadoEn: string | null | undefined,
) {
  return rsvpPropsBase(
    parseRsvpTextos(data.rsvpTextosJson),
    {
      rsvpTitulo: data.eventoRsvpTitulo,
      rsvpTituloEn: data.eventoRsvpTituloEn,
      rsvpSubtitulo: data.eventoRsvpSubtitulo,
      rsvpSubtituloEn: data.eventoRsvpSubtituloEn,
      rsvpTelefonoTitulo: data.eventoRsvpTelefonoTitulo,
      rsvpTelefonoTituloEn: data.eventoRsvpTelefonoTituloEn,
    },
    deadlineCalculadoEs,
    deadlineCalculadoEn,
    false,
  );
}

/**
 * Props de encabezado + textos para DynamicRsvpForm desde la invitación
 * (regla RSVP extendida a invitaciones). Los overrides viven en
 * configPlantilla.rsvpTextosJson (editor Sección 4, bajo el botón).
 * Prioridad: texto del editor de textos > campos actuales del evento
 * (rsvpTitulo, rsvpSubtitulo, rsvpTelefonoTitulo, frase de fecha límite)
 * > default del formulario.
 *
 * `encabezadoOculto` es para los templates cuya tarjeta ya dice "RSVP"
 * (Gatsby, Gypsy Burgundy): título/subtítulo se quedan ocultos como hoy
 * y solo aplican los textos del cuerpo del formulario.
 */
export function rsvpPropsDesdeInvitacion(
  data: RsvpEncabezadoHeredado & {
    configPlantilla?: Record<string, any> | null;
  },
  deadlineCalculadoEs: string | null | undefined,
  deadlineCalculadoEn: string | null | undefined,
  opts?: { encabezadoOculto?: boolean },
) {
  return rsvpPropsBase(
    parseRsvpTextos(data.configPlantilla?.rsvpTextosJson),
    data,
    deadlineCalculadoEs,
    deadlineCalculadoEn,
    Boolean(opts?.encabezadoOculto),
  );
}
