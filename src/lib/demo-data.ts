import { InvitationData } from "@/components/invitation/InvitationMobileView";

// =========================================================================
// 1. BLUE BUTTERFLY GARDEN (Valeria Morales - Quinceañera & Gala)
// =========================================================================
export const DEMO_BUTTERFLY: InvitationData = {
  id: "demo-butterfly",
  slug: "mariposas-xv",
  tipoEvento: "QUINCEANERA",
  estiloPlantilla: "BLUE_BUTTERFLY",
  titulo: "Valeria Morales",
  subtitulo: "My Quinceañera",
  frasePersonalizada:
    "“Doy gracias a Dios por concederme la dicha de celebrar mis quince primaveras, y a mis padres por guiar cada uno de mis pasos con amor incondicional.”",
  autorBendicion: "Con amor, tu familia",
  textoDisco: "Click to Play Music",
  fechaEvento: new Date("2026-10-24T15:00:00Z"),
  fechaTextoPersonalizada: "SATURDAY, OCTOBER 24, 2026 AT 3 PM",
  fotoPortadaUrl: "/assets/template-butterfly/foto-columpio-portada.webp",
  fotoInfanciaUrl: "/assets/template-butterfly/foto-sesion-1.webp",
  fotoActualUrl: "/assets/template-butterfly/foto-sesion-2.webp",
  fotoCierreUrl: "/assets/template-butterfly/foto-gala-vestido.webp",
  musicaUrl:
    "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-piano-112199.mp3",
  telefonoWhatsappRsvp: "18181234567",
  fechaLimiteRsvp: "20 de Octubre",
  maxPasesPorInvitado: 3,
  recepcionNombre: "QUINCE PALACE",
  recepcionDireccion: "123 Quince St, City, ST 90210",
  recepcionMapUrl: "https://maps.google.com",
  dressCodeTitulo: "Formal & Elegant",
  dressCodeNota:
    "Agradecemos reservar los tonos azul celeste y blanco exclusivamente para la quinceañera.",
  coloresReservados: ["#7FA2C6", "#FFFFFF"],
  fechaPlacaMes: "OCTUBRE",
  fechaPlacaHora: "A LAS 3:00 PM",
  fechaPlacaLugar: "QUINCE PALACE",
  countdownEncabezado: "Faltan sólo...",
  dressCodeEtiqueta: "Formal & Rigurosa Etiqueta",
  dressCodeColoresReservados: "Tonos azul celeste y blanco reservados exclusivamente para la quinceañera",
  regalosMensaje: "Tu presencia es nuestro mayor regalo. Si deseas tener un detalle con la quinceañera, dispondremos de un cofre en la recepción.",
  regalosZelle: "valeria.xv@example.com",
  regalosCashApp: "$ValeriaXV",
  rsvpFechaLimite: "Favor de confirmar antes del 20 de Octubre",
  rsvpDiasAntes: 15,
  mensajeDespedida: "See You Soon! With love and gratitude for being part of this fairytale day.",
  itinerarioJson: [
    { hora: "04:30 PM", titulo: "Llegada & Recepción", tipoIcono: "car" },
    { hora: "05:30 PM", titulo: "Misa Solemne de Acción de Gracias", tipoIcono: "church" },
    { hora: "07:00 PM", titulo: "Cena & Brindis de Honor", tipoIcono: "wine" },
    { hora: "08:30 PM", titulo: "Vals de Gala & Pista de Baile", tipoIcono: "crown" },
  ],
  corteHonorJson: {
    chambelan: "Sebastián Ramos",
    damas: ["Camila", "Valentina", "Sofía", "Isabella"],
    parents: "Carlos & Elena Morales",
    padrinos: ["Roberto & Patricia Méndez"],
  },
};

// =========================================================================
// 2. BLUSH ROSE FILMSTRIP (Isabella Cordero - Canva T1)
// =========================================================================
export const DEMO_ISABELLA: InvitationData = {
  id: "demo-isabella",
  slug: "isabella-xv",
  tipoEvento: "QUINCEANERA",
  estiloPlantilla: "ELEGANT_ROSE",
  titulo: "Isabella Cordero",
  subtitulo: "Quinceañera",
  frasePersonalizada: "Celebrating Fifteen Amazing Years—The Best Is Yet to Come.",
  fechaEvento: new Date("2026-07-18T23:00:00Z"), // 4:00 PM hora de Los Ángeles (antes 16:00Z = 9:00 AM LA; el medallón mostraba 4:00 PM solo por el fallback)
  fechaTextoPersonalizada: "SUNDAY, JULY 18 • 4:00 PM",
  fotoPortadaUrl: "/assets/template-rose/51d8fb6fdca05936497b8c7f02e14280.webp",
  fotoInfanciaUrl: "/assets/template-rose/722d78548334333072ad7200e4f8233e.webp",
  fotoActualUrl: "/assets/template-rose/5f24871f73b9424764387ef47bb5723e.webp",
  fotoCierreUrl: "/assets/template-rose/51d8fb6fdca05936497b8c7f02e14280.webp",
  musicaUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  musicaTitulo: "Photograph - Ed Sheeran",
  videoUrl: "https://www.youtube.com/embed/0ZVsGVE1qCg",
  telefonoWhatsappRsvp: "18181234567",
  fechaLimiteRsvp: "June 20th",
  maxPasesPorInvitado: 4,
  ceremoniaNombre: "St. Mary's Church",
  ceremoniaDireccion: "Any City, Any Street, AZ 12345",
  ceremoniaMapUrl: "https://maps.google.com/?q=St.+Mary's+Church",
  recepcionNombre: "Grand Ballroom",
  recepcionDireccion: "Any City, Any Street, AZ 12345",
  recepcionMapUrl: "https://maps.google.com/?q=Grand+Ballroom",
  dressCodeTitulo: "Formal & Elegant Attire",
  dressCodeNota: "We invite our guests to dress in elegant formal attire as we celebrate together. Reserved color: Blush pink for the Quinceañera.",
  wishlistUrl: "https://www.amazon.com/baby-reg",
  idiomaDefault: "bilingual",
  configPlantilla: {
    accommodationTexto:
      "A room block has been reserved for our guests. Please contact us for reservation details and booking information.",
    accommodationTextoEn:
      "A room block has been reserved for our guests. Please contact us for reservation details and booking information.",
  },
  itinerarioJson: [
    { hora: "4:00 PM", titulo: "Misa", tituloEn: "Mass", tipoIcono: "church" },
    { hora: "5:00 PM", titulo: "Entrada", tituloEn: "Entrance", tipoIcono: "car" },
    { hora: "6:00 PM", titulo: "Vals", tituloEn: "Waltz", tipoIcono: "crown" },
    { hora: "7:00 PM", titulo: "Cena", tituloEn: "Dinner", tipoIcono: "wine" },
    { hora: "9:00 PM", titulo: "Fiesta", tituloEn: "Party", tipoIcono: "party" },
  ],
  corteHonorJson: {
    chambelan: "Emilio Salazar",
    damas: ["Isabella Cordero", "Valeria Morales", "Sofia Villanueva", "Emilia Rodriguez", "Camila Aguilar", "Maria Paz Leon", "Alondra Jimenez", "Regina Castro", "Natalia Sanchez"],
    chambelanes: ["Diego Alvarez", "Santiago Lopez", "Francisco Ruiz", "Mateo Ramírez", "Alejandro Torres"],
    padrinos: ["Miguel Herrera", "Daniela Herrera"],
  },
  historiaHitosJson: [
    {
      foto: "/assets/template-rose/722d78548334333072ad7200e4f8233e.webp",
      fecha: "2011",
      titulo: "First Steps",
      texto: "Every story has a beginning, and mine started with the love of family, the comfort of home, and countless little moments that became treasured memories.",
    },
    {
      foto: "/assets/template-rose/94a9fcddf0e62c3f0ffe60a5a769dd9c.webp",
      fecha: "2016",
      titulo: "New Adventures",
      texto: "With each new adventure came exciting firsts, growing confidence, and friendships that would become an important part of my journey.",
    },
    {
      foto: "/assets/template-rose/97da854ac288883d24133acda9d854ca.webp",
      fecha: "2020",
      titulo: "Treasured Memories",
      texto: "From laughter-filled days to unforgettable memories, these special people helped shape the person I am today.",
    },
    {
      foto: "/assets/template-rose/39e6d693ec9d82a484d96df04a0cffd3.webp",
      fecha: "2024",
      titulo: "Loyal Companion",
      texto: "And through every chapter, there was one loyal companion by my side—sharing the cuddles, the adventures, and all of life's happiest moments.",
    },
  ],
};

// =========================================================================
// 3. FAIRYTALE CHÂTEAU (Emma & Lucas - Canva T2)
// =========================================================================
export const DEMO_EMMA_LUCAS: InvitationData = {
  id: "demo-emma-lucas",
  slug: "emma-and-lucas",
  tipoEvento: "BODA",
  estiloPlantilla: "FAIRYTALE_CHATEAU",
  titulo: "Emma & Lucas",
  subtitulo: "Fairytale Château Wedding at Oheka Castle",
  frasePersonalizada: "Together with their families, invite you to their wedding celebration.",
  fechaEvento: new Date("2030-07-22T15:30:00Z"),
  fechaTextoPersonalizada: "SATURDAY, JULY 22, 2030 AT 3:30 PM",
  fotoPortadaUrl:
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
  musicaUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  telefonoWhatsappRsvp: "18189876543",
  fechaLimiteRsvp: "July 15",
  maxPasesPorInvitado: 2,
  recepcionNombre: "Oheka Castle Estate",
  recepcionDireccion: "8221 Sunset Blvd, West Hollywood, CA",
  recepcionMapUrl: "https://maps.google.com",
  dressCodeTitulo: "Semi-Formal and Elegant",
  dressCodeNota: "Feel free to add a touch of pastel to match our theme.",
  wishlistUrl: "https://www.zola.com/registry",
  configPlantilla: {
    hospedaje: {
      hotelNombre: "Oheka Castle",
      suitesInfo:
        "Accommodation for up to 42 guests\nElegant, luxury private suites\nBuffet breakfast, pool & garden access included\nSpecial wedding rates from $250 per night",
    },
    transporte: {
      shuttlesInfo:
        "Shuttles will be available to transport guests from the ceremony to the reception. Shuttles will depart right after the ceremony.",
    },
  },
};

// =========================================================================
// 4. QUINCE ROSADO (Magdalena - Canva)
// =========================================================================
export const DEMO_QUINCE_ROSADO: InvitationData = {
  id: "demo-quince-rosado",
  slug: "quince-rosado",
  tipoEvento: "QUINCEANERA",
  estiloPlantilla: "QUINCE_ROSADO",
  titulo: "Magdalena",
  subtitulo: "Mis Quince Años",
  frasePersonalizada:
    "Con la bendición de Dios y el amor de mi familia, tengo el honor de invitarte a celebrar este día tan esperado.",
  fechaEvento: new Date("2026-12-05T16:00:00Z"),
  fechaTextoPersonalizada: "SÁBADO 5 DE DICIEMBRE, 2026 • 4:00 PM",
  fotoPortadaUrl: "/assets/template-quince-rosado/90043c428c5ec72c7adb26dce69dedd2.webp",
  fotoInfanciaUrl: "/assets/template-quince-rosado/083dc0c793669d4a4d4a782851e93f65.webp",
  fotoActualUrl: "/assets/template-quince-rosado/90043c428c5ec72c7adb26dce69dedd2.webp",
  fotoCierreUrl: "/assets/template-quince-rosado/90043c428c5ec72c7adb26dce69dedd2.webp",
  musicaUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  telefonoWhatsappRsvp: "18181234567",
  fechaLimiteRsvp: "15 de Noviembre",
  maxPasesPorInvitado: 4,
  ceremoniaNombre: "Parroquia San Juan Bautista",
  ceremoniaDireccion: "Av. Las Rosas 450",
  ceremoniaMapUrl: "https://maps.google.com",
  recepcionNombre: "Hacienda Real Gala",
  recepcionDireccion: "Km 12 Carretera Antigua",
  recepcionMapUrl: "https://maps.google.com",
  dressCodeTitulo: "Rigurosa Etiqueta & Elegante",
  dressCodeNota: "Agradecemos reservar los tonos rosa para la quinceañera.",
  coloresReservados: ["#F3C5D0", "#7A002A"],
};

// =========================================================================
// 5. PRINCESA ROSA (Elsy - XV Años Clásica)
// =========================================================================
export const DEMO_ELSY: InvitationData = {
  id: "demo-elsy",
  slug: "elsy-xv",
  tipoEvento: "QUINCEANERA",
  estiloPlantilla: "PRINCESA_ROSA",
  titulo: "Elsy",
  subtitulo: "An Unforgettable Celebration Awaits",
  frasePersonalizada:
    "Desde pequeña, Elsy soñó con este instante. Hoy celebramos el hermoso paso de niña a señorita, rodeada del cariño y bendición de quienes han guiado cada uno de sus pasos.",
  fechaEvento: new Date("2026-12-05T14:00:00Z"),
  fechaTextoPersonalizada: "DECEMBER 05, 2026 AT 2 PM",
  fotoPortadaUrl:
    "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80",
  fotoInfanciaUrl:
    "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80",
  fotoActualUrl:
    "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80",
  fotoCierreUrl:
    "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
  musicaUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  telefonoWhatsappRsvp: "18181234567",
  recepcionNombre: "Grand Ballroom Estate",
  recepcionDireccion: "123 Forever Street, Los Ángeles, CA",
  recepcionMapUrl: "https://maps.google.com",
};

// =========================================================================
// 6. CORALINE OTHER WORLD (Canva T4 - Místico)
// =========================================================================
export const DEMO_CORALINE: InvitationData = {
  id: "demo-coraline",
  slug: "coraline-party",
  tipoEvento: "CUMPLEANOS",
  estiloPlantilla: "CORALINE_MYSTICAL",
  titulo: "Valeria's 15th Mystery",
  subtitulo: "Coraline Other World Secret Party",
  frasePersonalizada: "You have found the secret door... be careful what you wish for!",
  fechaEvento: new Date("2026-10-31T18:00:00Z"),
  fechaTextoPersonalizada: "OCTOBER 31, 2026 • 6:00 PM",
  fotoPortadaUrl:
    "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
  musicaUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  telefonoWhatsappRsvp: "18181234567",
  recepcionNombre: "The Pink Palace Apartments & Secret Garden",
  recepcionDireccion: "123 Oregon Fall Way, Ashland, OR",
  recepcionMapUrl: "https://maps.google.com",
  dressCodeTitulo: "Other World Attire: Yellow & Deep Blue",
};

// =========================================================================
// 7. CLÁSICA IMPERIAL (Sofía & Alejandro - Boda de Gala)
// =========================================================================
export const DEMO_BODA: InvitationData = {
  id: "demo-boda",
  slug: "sofia-y-alejandro",
  tipoEvento: "BODA",
  estiloPlantilla: "CLASICA_IMPERIAL",
  titulo: "Sofía & Alejandro",
  subtitulo: "Nuestra Boda",
  fechaEvento: new Date("2026-10-24T18:00:00Z"),
  fechaTextoPersonalizada: "SÁBADO 24 DE OCTUBRE • 6:00 PM",
  fotoPortadaUrl:
    "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=800&q=80",
  musicaUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  telefonoWhatsappRsvp: "18189876543",
  recepcionNombre: "Hacienda Los Laureles",
  recepcionDireccion: "Km 14 Carretera Antigua",
  recepcionMapUrl: "https://maps.google.com",
};

// =========================================================================
// 8. ESMERALDA ROYAL (Gala Nocturna de Lujo)
// =========================================================================
export const DEMO_ESMERALDA: InvitationData = {
  id: "demo-esmeralda",
  slug: "esmeralda-royal",
  tipoEvento: "QUINCEANERA",
  estiloPlantilla: "ESMERALDA_ROYAL",
  titulo: "Renata Villarreal",
  subtitulo: "Gala Esmeralda & Oro",
  frasePersonalizada: "Una noche mágica bajo el resplandor esmeralda y el oro real.",
  fechaEvento: new Date("2026-11-14T19:00:00Z"),
  fechaTextoPersonalizada: "SÁBADO 14 DE NOVIEMBRE • 7:00 PM",
  fotoPortadaUrl:
    "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
  musicaUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  telefonoWhatsappRsvp: "18181234567",
  recepcionNombre: "Salón Real Esmeralda",
  recepcionDireccion: "Av. Las Palmas 880",
  recepcionMapUrl: "https://maps.google.com",
};

// =========================================================================
// 9. JARDÍN BOTÁNICA (Romántica / Boho)
// =========================================================================
export const DEMO_JARDIN: InvitationData = {
  id: "demo-jardin",
  slug: "jardin-botanica",
  tipoEvento: "BODA",
  estiloPlantilla: "JARDIN_BOTANICA",
  titulo: "Camila & Mateo",
  subtitulo: "Amor en el Jardín",
  frasePersonalizada: "Donde florece nuestro amor eterno, entre hojas de olivo y brisa de otoño.",
  fechaEvento: new Date("2026-09-19T17:00:00Z"),
  fechaTextoPersonalizada: "SÁBADO 19 DE SEPTIEMBRE • 5:00 PM",
  fotoPortadaUrl:
    "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=800&q=80",
  musicaUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  telefonoWhatsappRsvp: "18189876543",
  recepcionNombre: "Jardín Botánico Los Olivos",
  recepcionDireccion: "Camino del Bosque 102",
  recepcionMapUrl: "https://maps.google.com",
};

// =========================================================================
// 10. MINIMALISTA EDITORIAL (Vogue / Alta Moda)
// =========================================================================
export const DEMO_MINIMALISTA: InvitationData = {
  id: "demo-minimalista",
  slug: "minimalista-editorial",
  tipoEvento: "BODA",
  estiloPlantilla: "MINIMALISTA_EDITORIAL",
  titulo: "Victoria & David",
  subtitulo: "The Modern Wedding",
  frasePersonalizada: "Simplicity is the keynote of all true elegance.",
  fechaEvento: new Date("2026-10-10T18:00:00Z"),
  fechaTextoPersonalizada: "OCTOBER 10, 2026 • 6:00 PM",
  fotoPortadaUrl:
    "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80",
  musicaUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  telefonoWhatsappRsvp: "18189876543",
  recepcionNombre: "The Modern Loft Studio",
  recepcionDireccion: "500 Soho Street, New York, NY",
  recepcionMapUrl: "https://maps.google.com",
};


// =========================================================================
// 7. BLUSH PRINCESS (Isabella Sofia Hernandez - Replica Canva CouCou)
// =========================================================================
export const DEMO_BLUSH: InvitationData = {
  id: "demo-blush",
  slug: "blush-princess-xv",
  tipoEvento: "QUINCEANERA",
  estiloPlantilla: "BLUSH_PRINCESS",
  titulo: "Isabella Sofia",
  subtitulo: "My Quinceañera",
  fechaEvento: new Date("2027-11-27T14:00:00-06:00"),
  fechaTextoPersonalizada: "SATURDAY, NOVEMBER 27, 2027 AT 2 PM",
  fotoPortadaUrl: "/assets/template-blush/foto-1.webp",
  fotoInfanciaUrl: "/assets/template-blush/foto-nina.webp",
  fotoActualUrl: "/assets/template-blush/foto-2.webp",
  fotoCierreUrl: "/assets/template-blush/foto-3.webp",
  musicaUrl:
    "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-piano-112199.mp3",
  musicaTitulo: "Tiempo de Vals — Chayanne",
  telefonoWhatsappRsvp: "(210) 555-0147",
  emailOrganizador: "hola@familiahernandez.com",
  fechaLimiteRsvp: "November 12th",
  maxPasesPorInvitado: 4,
  ceremoniaNombre: "St. Michael Catholic Church",
  ceremoniaDireccion: "245 Oakridge Avenue, San Antonio, Texas",
  ceremoniaMapUrl: "https://maps.google.com/?q=St.+Michael+Catholic+Church+San+Antonio+TX",
  recepcionNombre: "Magnolia Grand Ballroom",
  recepcionDireccion: "1800 River Walk Blvd, San Antonio, Texas",
  recepcionMapUrl: "https://maps.google.com/?q=Magnolia+Grand+Ballroom+San+Antonio+TX",
  dressCodeTitulo: "Vestimenta Elegante",
  dressCodeTituloEn: "Elegant Attire",
  dressCodeNota:
    "Se recomienda vestimenta formal. Acompañanos con tus mejores galas para celebrar esta ocasión inolvidable.",
  dressCodeNotaEn:
    "Formal attire encouraged. Please join us in your finest attire as we celebrate this unforgettable occasion.",
  coloresReservados: ["#EFC3D0", "#E7D3B3", "#B7A08C", "#B08D3C"],
  regalosMensaje:
    "Su presencia es el mejor regalo. Si desean obsequiar algo más, preparamos una mesa de regalos para su comodidad. Con gratitud, la Familia Hernández.",
  regalosMensajeEn:
    "Your presence is the greatest gift we could ask for. If you'd like to celebrate with a gift, we've created a registry for your convenience. With gratitude, The Hernández Family",
  mesaRegalosJson: { plataformas: ["Amazon", "Target"] },
  wishlistUrl: "https://www.amazon.com",
  rsvpDiasAntes: 15,
  idiomaDefault: "bilingual",
  mensajeDespedida:
    "Your love and support mean the world to us, and we can't wait to celebrate together!",
  hospedajeJson: {
    mensaje:
      "Whether you're traveling from near or far, we've selected a few wonderful accommodations close to the celebration. We recommend reserving your room in advance for the best availability.",
  },
  transporteJson: {
    mensaje:
      "For guests traveling from out of town, nearby hotels and accommodations can be found below. Complimentary parking will be available at the venue. Ride-share services are readily available throughout the area.",
  },
  configPlantilla: {
    familiaAnfitriona: "La Familia Hernández",
    familiaAnfitrionaEn: "The Hernández Family",
  },
  corteHonorJson: {
    parents: "Carlos & Elena Hernández",
    damas: [
      "Sofia Martinez",
      "Valeria Cruz",
      "Camila Ramirez",
      "Natalie Flores",
      "Emily Torres",
      "Gabriela Herrera",
      "Lucia Morales",
    ],
    chambelanes: [
      "Daniel Hernandez",
      "Mateo Garcia",
      "Sebastian Rivera",
      "Adrian Castillo",
      "Nicolas Lopez",
      "Diego Santos",
      "Alexander Reyes",
    ],
    padrinos: [
      "Padrinos de Honor: Carlos & Elena Mendoza",
      "Padrinos de la Corona: Miguel & Patricia Alvarez",
      "Padrinos de la Biblia: Ricardo & Isabel Torres",
      "Padrinos del Rosario: Javier & Monica Ramirez",
      "Padrinos del Anillo: Fernando & Laura Morales",
      "Padrinos del Ramo: Eduardo & Sofia Castillo",
      "Padrinos de las Zapatillas: Roberto & Cristina Lopez",
      "Padrinos de la Muñeca: Andres & Veronica Garcia",
    ],
    mensajeGratitud:
      "A Quinceañera is made even more meaningful by the love and support of those who stand beside me. I am honored to celebrate this unforgettable day with my amazing court.",
  },
};


// =========================================================================
// =========================================================================
// 7b. BLUSH ENVELOPE XV (Isabella Sofia Hernandez - Canva CouCou Envelope & Polaroid)
// =========================================================================
export const DEMO_BLUSH_ENVELOPE: InvitationData = {
  ...DEMO_BLUSH,
  id: "demo-blush-envelope",
  slug: "blush-envelope-xv",
  estiloPlantilla: "BLUSH_ENVELOPE",
};

// 8. QUINCE ERA PINK (Issabella Gonzales - Replica Canva The Hanger PH)
// =========================================================================
export const DEMO_ERA: InvitationData = {
  id: "demo-era",
  slug: "era-pink-xv",
  tipoEvento: "QUINCEANERA",
  estiloPlantilla: "QUINCE_ERA_PINK",
  titulo: "Issabella Gonzales",
  subtitulo: "My Quinceañera",
  frasePersonalizada: "I'm excited to share this special day with you.",
  fechaEvento: new Date("2027-12-18T14:00:00-08:00"),
  fechaTextoPersonalizada: "SATURDAY, DECEMBER 18, 2027 AT 2 PM",
  fotoPortadaUrl: "/assets/template-era-pink/foto-sentada.webp",
  fotoInfanciaUrl: "/assets/template-era-pink/foto-retrato.webp",
  fotoActualUrl: "/assets/template-era-pink/foto-espalda.webp",
  fotoCierreUrl: "/assets/template-era-pink/foto-sentada.webp",
  musicaUrl:
    "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-piano-112199.mp3",
  musicaTitulo: "Never Grow Up (Taylor's Version) — Taylor Swift",
  telefonoWhatsappRsvp: "(323) 555-0164",
  emailOrganizador: "hola@familiagonzales.com",
  fechaLimiteRsvp: "November 15",
  maxPasesPorInvitado: 4,
  ceremoniaNombre: "St. John Church",
  ceremoniaDireccion: "123 Hilltop Ave, Los Angeles, California",
  ceremoniaMapUrl: "https://maps.app.goo.gl/xgPfoiWX1nXCRf5W6",
  recepcionNombre: "Willow Garden Estate",
  recepcionDireccion: "225 Hilltop Ave, Los Angeles, CA",
  recepcionMapUrl: "https://maps.app.goo.gl/Wd9egHa7TXeL6UzVA",
  dressCodeTitulo: "Dress Code",
  dressCodeNota: "Pasteles suaves y semiformal elegante",
  dressCodeNotaEn: "Soft pastels & semi-formal elegant",
  coloresReservados: ["#D98CA6", "#F3D9DE", "#B98A94"],
  regalosMensaje:
    "Estamos muy agradecidos de celebrar contigo. Los regalos no son necesarios, pero puedes visitar nuestro registro de Amazon si lo deseas.",
  regalosMensajeEn:
    "We're simply grateful to celebrate with you. Gifts aren't required, but you may visit our Amazon Registry if you wish.",
  mesaRegalosJson: { plataformas: ["Amazon"] },
  wishlistUrl: "https://www.amazon.com/registries",
  rsvpDiasAntes: 30,
  idiomaDefault: "en",
  transporteJson: { mensaje: "Shuttles available from ceremony to reception" },
  configPlantilla: {
    familiaAnfitriona: "La Familia Gonzales",
    familiaAnfitrionaEn: "Mr. & Mrs. Gonzales",
    ceremoniaHora: "3:00 PM",
    recepcionHora: "4:30 PM",
  },
};


// =========================================================================
// 9. MISS 15 (Isabella Torres - Replica Canva Miss 15 Años)
// =========================================================================
export const DEMO_MISS15: InvitationData = {
  id: "demo-miss15",
  slug: "miss-15-xv",
  tipoEvento: "QUINCEANERA",
  estiloPlantilla: "MISS_15",
  titulo: "Isabella Torres",
  subtitulo: "Mis 15 Años",
  frasePersonalizada: "I can't wait to celebrate with you!",
  fechaEvento: new Date("2027-07-24T13:30:00-05:00"),
  fechaTextoPersonalizada: "SATURDAY, JULY 24, 2027 AT 1:30 PM",
  fotoPortadaUrl: "/assets/template-miss15/foto-columpio.webp",
  fotoInfanciaUrl: "/assets/template-miss15/foto-damas.webp",
  fotoActualUrl: "/assets/template-miss15/foto-columpio-2.webp",
  fotoCierreUrl: "/assets/template-miss15/foto-retrato.webp",
  musicaUrl:
    "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-piano-112199.mp3",
  musicaTitulo: "Slow Down, Little Heart — Linhy",
  telefonoWhatsappRsvp: "(210) 555-0119",
  emailOrganizador: "hola@familiatorres.com",
  fechaLimiteRsvp: "June 15",
  maxPasesPorInvitado: 4,
  ceremoniaNombre: "St. Mary's Church",
  ceremoniaDireccion: "San Antonio, TX",
  ceremoniaMapUrl: "",
  recepcionNombre: "Grand Ballroom",
  recepcionDireccion: "San Antonio, TX",
  recepcionMapUrl: "",
  dressCodeTitulo: "Dress Code",
  dressCodeNota: "Elegante y semiformal. Se invita a usar colores pastel o suaves a tono con el tema.",
  dressCodeNotaEn: "Elegant & Semi-Formal. Guests are encouraged to wear pastel or soft colors to match the theme.",
  regalosMensaje: "¡Tu presencia es el mejor regalo! Pero si quieres traer algo, revisa la lista de deseos.",
  regalosMensajeEn: "Your presence is the best gift of all! But if you'd like to bring something, feel free to check the wishlist below.",
  mesaRegalosJson: { plataformas: ["Amazon"] },
  wishlistUrl: "https://www.amazon.com/registries",
  rsvpDiasAntes: 39,
  idiomaDefault: "en",
  hospedajeJson: {
    mensaje: "For our out-of-town guests, we have reserved rooms at a partner hotel. Mention Isabella's Quinceañera when booking to receive a special rate.",
  },
  itinerarioJson: [
    { hora: "3:00 PM", titulo: "Mass", tipoIcono: "mass", descripcion: "St. Mary's Church, San Antonio, TX" },
    { hora: "4:30 PM", titulo: "Entrance", tipoIcono: "entrance", descripcion: "Grand Ballroom, San Antonio" },
    { hora: "5:00 PM", titulo: "Waltz", tipoIcono: "waltz" },
    { hora: "6:00 PM", titulo: "Dinner", tipoIcono: "dinner" },
    { hora: "8:00 PM", titulo: "Party", tipoIcono: "party" },
  ],
  corteHonorJson: {
    parents: "Mateo & Camila Torres",
    damas: ["Valeria Sandoval", "Camila Esparza", "Mariana Delgado", "Luna Herrera", "Isabela Ríos", "Sofía Navarro", "Julieta Montoya"],
    chambelanHonor: "Joaquín Jiménez",
    chambelanes: ["Diego Torres", "Emiliano Vega", "Thiago Mendoza", "Mateo Castillo", "Nicolás Jiménez", "Alejandro Cruz", "Samuel Ramírez"],
    mensajeGratitud: "I can't wait to celebrate my quinceañera with you! Thank you so much for being part of this unforgettable moment. Your hugs, your love, and your smiles mean so much to me!",
  },
  configPlantilla: {},
};


// =========================================================================
// 10. BABY BLUE (Elina Miguel - Replica Canva Studio Eburnean)
// =========================================================================
export const DEMO_BABY_BLUE: InvitationData = {
  id: "demo-baby-blue",
  slug: "baby-blue-xv",
  tipoEvento: "QUINCEANERA",
  estiloPlantilla: "BABY_BLUE",
  titulo: "Elina Miguel",
  subtitulo: "My Quinceañera",
  frasePersonalizada: "You're invited!",
  fechaEvento: new Date("2027-08-07T17:00:00-05:00"),
  fechaTextoPersonalizada: "SATURDAY, AUGUST 7, 2027 AT 5:00 PM",
  fotoPortadaUrl: "/assets/template-baby-blue/foto-gazebo.webp",
  fotoInfanciaUrl: "/assets/template-baby-blue/foto-bebe.webp",
  fotoActualUrl: "/assets/template-baby-blue/foto-camara.webp",
  fotoCierreUrl: "/assets/template-baby-blue/foto-espalda.webp",
  musicaUrl:
    "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-piano-112199.mp3",
  musicaTitulo: "",
  telefonoWhatsappRsvp: "(123) 456-7890",
  emailOrganizador: "hello@reallygreatsite.com",
  fechaLimiteRsvp: "July 20",
  maxPasesPorInvitado: 4,
  ceremoniaNombre: "St. Andrew's Church",
  ceremoniaDireccion: "Any City, TX",
  ceremoniaMapUrl: "https://maps.app.goo.gl/2bPhi3avmo95TCSo8",
  recepcionNombre: "Heaven Banquet Room",
  recepcionDireccion: "123 Anywhere St, Any City, TX 112233",
  recepcionMapUrl: "https://maps.app.goo.gl/2bPhi3avmo95TCSo8",
  dressCodeTitulo: "Dress Code",
  dressCodeNota: "Vestimenta formal, en armonía con el tema del evento.",
  dressCodeNotaEn: "Formal attire in harmony with the event's theme.",
  regalosMensaje:
    "Tu presencia es el regalo más grande. Si deseas dar algo extra, preparamos un pequeño registro con mis artículos favoritos (Registro No. 12345).",
  regalosMensajeEn:
    "Your presence is the greatest gift of all. If you wish to give something extra, a small registry has been thoughtfully prepared with a few of my favorite items (Registry No. 12345).",
  mesaRegalosJson: { plataformas: ["MyWishlist"] },
  wishlistUrl: "https://mywishlist.online",
  rsvpDiasAntes: 18,
  idiomaDefault: "en",
  configPlantilla: {
    ceremoniaHora: "3:00 PM",
    familiaAnfitriona: "Miguel y Hannah",
    familiaAnfitrionaEn: "Miguel and Hannah",
    contactoNombre: "Hannah Ramos",
    cartaTextoEn:
      "A special chapter begins as I step into my fifteenth year, surrounded by the love and laughter of the people who mean the most to me. To my family — thank you for your unconditional love, your encouragement, and for always believing in me. You are my foundation and my greatest blessing.",
    cartaTexto:
      "Comienza un capítulo especial al llegar a mis quince años, rodeada del amor y la alegría de las personas que más quiero. A mi familia: gracias por su amor incondicional, su apoyo y por siempre creer en mí. Son mi base y mi mayor bendición.",
  },
};

// =========================================================================
// 11. BEAUTY QUINCE (Jasmine - Replica Canva Beauty Quince Invitation)
// Nota demo: el Canva original dice "Saturday, August 22, 20XX" (año
// placeholder). Para que el demo tenga un sábado real, se usa el sábado
// 21 de agosto de 2027 a las 7 PM.
// =========================================================================
export const DEMO_BEAUTY: InvitationData = {
  id: "demo-beauty",
  slug: "beauty-quince-xv",
  tipoEvento: "QUINCEANERA",
  estiloPlantilla: "BEAUTY_QUINCE",
  titulo: "Jasmine",
  subtitulo: "My Quinceañera",
  frasePersonalizada:
    "Fifteen candles softly glow, marking how much love you know. A touch of a woman, a heart still so sweet, the past and the future now dance at your feet.",
  fechaEvento: new Date("2027-08-21T19:00:00-07:00"),
  fechaTextoPersonalizada: "SATURDAY, AUGUST 21, 2027 AT 7:00 PM",
  fotoPortadaUrl: "/assets/template-beauty-quince/foto-carroza-atardecer.webp",
  fotoInfanciaUrl: "/assets/template-beauty-quince/foto-vestido-maniqui.webp",
  fotoActualUrl: "/assets/template-beauty-quince/foto-maquillaje.webp",
  fotoCierreUrl: "/assets/template-beauty-quince/arco-rosas-castillo.webp",
  musicaUrl:
    "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-piano-112199.mp3",
  musicaTitulo: "Vals Romántico en Piano",
  telefonoWhatsappRsvp: "(323) 555-0189",
  emailOrganizador: "hola@familiajasmine.com",
  fechaLimiteRsvp: "May 19",
  maxPasesPorInvitado: 4,
  ceremoniaNombre: "St. Joseph's Cathedral",
  ceremoniaDireccion: "123 Forever Street, Quince City",
  ceremoniaMapUrl: "https://maps.google.com/?q=St.+Joseph%27s+Cathedral",
  recepcionNombre: "Quince City Ballroom",
  recepcionDireccion: "123 Forever Street, Quince City",
  recepcionMapUrl: "https://maps.google.com/?q=123+Forever+Street+Quince+City",
  corteHonorJson: {
    chambelan: "Emilio Salazar",
    damas: ["Isabella Cordero", "Valeria Morales", "Sofia Villanueva", "Emilia Rodriguez", "Camila Aguilar", "Maria Paz Leon", "Alondra Jimenez", "Regina Castro"],
    chambelanes: ["Diego Alvarez", "Santiago Lopez", "Francisco Ruiz", "Mateo Ramírez", "Alejandro Torres", "Emiliano Vega"],
    padrinos: ["Miguel Herrera", "Daniela Herrera"],
  },
  dressCodeTitulo: "Dress Code",
  dressCodeNota: "Vestimenta formal. Trae zapatos cómodos para bailar toda la noche.",
  dressCodeNotaEn: "Formal attire. Bring comfy shoes to dance all night.",
  coloresReservados: ["#0A1E4A", "#C5A059", "#A6192E"],
  regalosMensaje:
    "The biggest gift I could ask for is for you to join me to celebrate my quinceañera. However, if you wish to bring a present, I will be leaving a registry list here. Thank you so much!",
  regalosMensajeEn:
    "The biggest gift I could ask for is for you to join me to celebrate my quinceañera. However, if you wish to bring a present, I will be leaving a registry list here. Thank you so much!",
  mesaRegalosJson: { plataformas: ["Amazon"] },
  wishlistUrl: "https://www.amazon.com",
  rsvpDiasAntes: 30,
  idiomaDefault: "bilingual",
  configPlantilla: {
    familiaAnfitriona: "La Familia de Jasmine",
    familiaAnfitrionaEn: "Jasmine's Family",
  },
};

// =========================================================================
// GATSBY 20'S (Chloe - Quinceañera Roaring Twenties Art Deco)
// =========================================================================
export const DEMO_GATSBY_20S: InvitationData = {
  id: "demo-gatsby-20s",
  slug: "gybsy-20s",
  tipoEvento: "QUINCEANERA",
  estiloPlantilla: "GATSBY_20S",
  titulo: "Chloe · Mis Quince Años",
  subtitulo: "A Roaring Good Time",
  frasePersonalizada: "“A little party never killed nobody. Te invito a celebrar mis quince años en una noche mágica de jazz, perlas y glamour estilo Gatsby.”",
  fechaEvento: new Date("2027-10-15T02:00:00Z"), // 14 oct 2027, 7:00 PM Los Angeles
  fechaTextoPersonalizada: "THURSDAY, OCTOBER 14, 2027 • 7:00 PM",
  fotoPortadaUrl: "/assets/templates/gatsby-20s/quinceanera-gatsby.webp",
  fotoInfanciaUrl: "/assets/templates/gatsby-20s/photo-chloe-portrait.webp",
  fotoActualUrl: "/assets/templates/gatsby-20s/photo-chloe-cake.webp",
  musicaUrl: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-piano-112199.mp3",
  telefonoWhatsappRsvp: "18181234567",
  fechaLimiteRsvp: "Sept 20th",
  maxPasesPorInvitado: 2,
  recepcionNombre: "GRAND HALL BALLROOM",
  recepcionDireccion: "1920 Speakeasy Blvd, Los Angeles, CA",
  recepcionMapUrl: "https://maps.google.com",
  dressCodeTitulo: "ROARING 20'S ATTIRE",
  dressCodeNota: "Vestimenta de gala estilo años 20: Vestidos de flecos, perlas, plumas, sombreros y trajes de etiqueta.",
  dressCodeNotaEn: "Dress to the nines! Flappers, fringe, feathers, pearls, fedoras & sharp suits.",
  coloresReservados: ["#C5A059", "#000000"],
  regalosMensaje: "Tu presencia es nuestro mejor regalo. Si deseas tener un detalle, contaremos con un buzón de sobres en la recepción.",
  regalosMensajeEn: "Your presence is our favorite gift. If you wish to bring a token of love, a card box will be at the reception.",
  rsvpFechaLimite: "Confirma antes del 20 de septiembre",
  rsvpFechaLimiteEn: "BY SEPTEMBER 20TH",
  rsvpDiasAntes: 24,
  mensajeDespedida: "Sharing this milestone with you means more than words can say!",
  idiomaDefault: "EN",
  corteHonorJson: {
    parents: "MATEO & CAMILA TORRES",
    damas: ["VALERIA SANDOVAL", "MARIANA DELGADO", "ISABELA RÍOS", "JULIETA MONTOYA", "CAMILA ESPARZA", "LUNA HERRERA", "SOFÍA NAVARRO"],
    chambelan: "JOAQUÍN JIMÉNEZ",
    chambelanes: ["DIEGO TORRES", "THIAGO MENDOZA", "NICOLÁS JIMÉNEZ", "SAMUEL RAMÍREZ", "EMILIANO VEGA", "MATEO CASTILLO", "ALEJANDRO CRUZ"],
  },
  configPlantilla: {
    nombreQuinceanera: "Chloe",
    fraseApertura: "Una Celebración Años 20",
    fraseAperturaEn: "A Roaring Twenties Celebration",
    subtitulo: "Mis Quince Años",
    subtituloEn: "My Sweet Fifteen",
    ticketFechaTexto: "THURSDAY 10.14.2027 • 7:00 PM • ADMIT ONE",
    venueNombre: "GRAND HALL BALLROOM",
    venueDireccion: "1920 Speakeasy Blvd, Los Angeles, CA",
    dressCodeTitulo: "ROARING 20'S ATTIRE",
    dressCodeTexto: "Dress to the nines! Flappers, fringe, feathers, pearls, fedoras & sharp suits.",
    cocktailsTitulo: "OPEN SPEAKEASY BAR",
    cocktailsTexto: "Signature mocktails, sparkling champagne towers & craft drinks all night.",
    agradecimientoTexto: "¡Compartir este momento tan especial con ustedes significa más de lo que las palabras pueden expresar!",
    agradecimientoTextoEn: "Sharing this milestone with you means more than words can say!",
    colorAcentoHex: "#C5A059",
  },
}

export const DEMO_GYPSY_BURGUNDY: InvitationData = {
  id: "demo-gypsy-burgundy",
  slug: "gybsy-burgundy",
  tipoEvento: "QUINCEANERA",
  estiloPlantilla: "GYPSY_BURGUNDY",
  titulo: "Chloe · Mis Quince Años",
  subtitulo: "A Roaring Good Time",
  frasePersonalizada: "“A little party never killed nobody. Te invito a celebrar mis quince años en una noche mágica de jazz, perlas y glamour estilo Gatsby.”",
  fechaEvento: new Date("2027-10-15T02:00:00Z"), // 14 oct 2027, 7:00 PM Los Angeles
  fechaTextoPersonalizada: "THURSDAY, OCTOBER 14, 2027 • 7:00 PM",
  fotoPortadaUrl: "/assets/templates/gypsy-burgundy/quinceanera-gatsby.webp",
  fotoInfanciaUrl: "/assets/templates/gypsy-burgundy/photo-chloe-portrait.webp",
  fotoActualUrl: "/assets/templates/gypsy-burgundy/photo-chloe-cake.webp",
  musicaUrl: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-piano-112199.mp3",
  telefonoWhatsappRsvp: "18181234567",
  fechaLimiteRsvp: "Sept 20th",
  maxPasesPorInvitado: 2,
  recepcionNombre: "GRAND HALL BALLROOM",
  recepcionDireccion: "1920 Speakeasy Blvd, Los Angeles, CA",
  recepcionMapUrl: "https://maps.google.com",
  dressCodeTitulo: "ROARING 20'S ATTIRE",
  dressCodeNota: "Vestimenta de gala estilo años 20: Vestidos de flecos, perlas, plumas, sombreros y trajes de etiqueta.",
  dressCodeNotaEn: "Dress to the nines! Flappers, fringe, feathers, pearls, fedoras & sharp suits.",
  coloresReservados: ["#C5A059", "#000000"],
  regalosMensaje: "Tu presencia es nuestro mejor regalo. Si deseas tener un detalle, contaremos con un buzón de sobres en la recepción.",
  regalosMensajeEn: "Your presence is our favorite gift. If you wish to bring a token of love, a card box will be at the reception.",
  rsvpFechaLimite: "Confirma antes del 20 de septiembre",
  rsvpFechaLimiteEn: "BY SEPTEMBER 20TH",
  rsvpDiasAntes: 24,
  mensajeDespedida: "Sharing this milestone with you means more than words can say!",
  idiomaDefault: "EN",
  corteHonorJson: {
    parents: "MATEO & CAMILA TORRES",
    damas: ["VALERIA SANDOVAL", "MARIANA DELGADO", "ISABELA RÍOS", "JULIETA MONTOYA", "CAMILA ESPARZA", "LUNA HERRERA", "SOFÍA NAVARRO"],
    chambelan: "JOAQUÍN JIMÉNEZ",
    chambelanes: ["DIEGO TORRES", "THIAGO MENDOZA", "NICOLÁS JIMÉNEZ", "SAMUEL RAMÍREZ", "EMILIANO VEGA", "MATEO CASTILLO", "ALEJANDRO CRUZ"],
  },
  configPlantilla: {
    nombreQuinceanera: "Chloe",
    fraseApertura: "Una Celebración Años 20",
    fraseAperturaEn: "A Roaring Twenties Celebration",
    subtitulo: "Mis Quince Años",
    subtituloEn: "My Sweet Fifteen",
    ticketFechaTexto: "THURSDAY 10.14.2027 • 7:00 PM • ADMIT ONE",
    venueNombre: "GRAND HALL BALLROOM",
    venueDireccion: "1920 Speakeasy Blvd, Los Angeles, CA",
    dressCodeTitulo: "ROARING 20'S ATTIRE",
    dressCodeTexto: "Dress to the nines! Flappers, fringe, feathers, pearls, fedoras & sharp suits.",
    cocktailsTitulo: "OPEN SPEAKEASY BAR",
    cocktailsTexto: "Signature mocktails, sparkling champagne towers & craft drinks all night.",
    agradecimientoTexto: "¡Compartir este momento tan especial con ustedes significa más de lo que las palabras pueden expresar!",
    agradecimientoTextoEn: "Sharing this milestone with you means more than words can say!",
    colorAcentoHex: "#C5A059",
  },
};

// Diccionario centralizado de los 8+ Demos del Sistema
export const ALL_SYSTEM_DEMOS: Record<string, InvitationData> = {
  "gybsy-20s": DEMO_GATSBY_20S,
  "gybsy-burgundy": DEMO_GYPSY_BURGUNDY,
  "gybsy-20's": DEMO_GATSBY_20S,
  "gatsby-20s": DEMO_GATSBY_20S,
  "gatsby": DEMO_GATSBY_20S,
  "roaring-20s": DEMO_GATSBY_20S,
  "blush-envelope-xv": DEMO_BLUSH_ENVELOPE,
  "blush-envelope": DEMO_BLUSH_ENVELOPE,
  "mariposas-xv": DEMO_BUTTERFLY,
  "blue-butterfly": DEMO_BUTTERFLY,
  "blush-princess-xv": DEMO_BLUSH,
  "blush-princess": DEMO_BLUSH,
  "era-pink-xv": DEMO_ERA,
  "miss-15-xv": DEMO_MISS15,
  "baby-blue-xv": DEMO_BABY_BLUE,
  "baby-blue": DEMO_BABY_BLUE,
  "beauty-quince-xv": DEMO_BEAUTY,
  "beauty-quince": DEMO_BEAUTY,
  "miss-15": DEMO_MISS15,
  "quince-era-pink": DEMO_ERA,
  "isabella-xv": DEMO_ISABELLA,
  "elegant-rose": DEMO_ISABELLA,
  "emma-and-lucas": DEMO_EMMA_LUCAS,
  "fairytale-chateau": DEMO_EMMA_LUCAS,
  "quince-rosado": DEMO_QUINCE_ROSADO,
  "elsy-xv": DEMO_ELSY,
  "princesa-rosa": DEMO_ELSY,
  "coraline-party": DEMO_CORALINE,
  "coraline-mystical": DEMO_CORALINE,
  "sofia-y-alejandro": DEMO_BODA,
  "clasica-imperial": DEMO_BODA,
  "esmeralda-royal": DEMO_ESMERALDA,
  "jardin-botanica": DEMO_JARDIN,
  "minimalista-editorial": DEMO_MINIMALISTA,
};

export function getSystemDemo(slug: string): InvitationData | null {
  if (!slug) return null;
  const clean = decodeURIComponent(slug).toLowerCase().trim().replace(/^\/demo\//, "");
  const base = ALL_SYSTEM_DEMOS[clean];
  if (!base) return null;

  return base;
}
