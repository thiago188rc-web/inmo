import type { Client } from "@/types/client";

// Reference date: 2026-06-28. All lastContact values are hardcoded ISO strings
// so server/client rendering stays consistent (no Date.now() during render).
export const mockClients: Client[] = [
  // ── URGENTES: >7 días sin contacto ──────────────────────────────────────
  {
    id: "c1",
    name: "Gabriel Torres",
    phone: "1154321098",
    email: "gabriel.torres@gmail.com",
    lookingFor: "Departamento 2 ambientes",
    zone: "Palermo",
    budget: "USD 90.000",
    status: "contactado",
    lastContact: "2026-06-19T14:30:00.000Z", // 9 días
    nextFollowup: "2026-06-25T00:00:00.000Z", // vencido
    notes: "Busca planta baja o 1er piso. Tiene perro. Financiación propia.",
    history: [
      {
        id: "h-c1-2",
        type: "whatsapp",
        content: "Le envié 3 opciones por WhatsApp. No respondió.",
        createdAt: "2026-06-21T09:00:00.000Z",
      },
      {
        id: "h-c1-1",
        type: "llamada",
        content: "Primera llamada. Muy interesado. Pide opciones en Palermo Hollywood.",
        createdAt: "2026-06-19T14:30:00.000Z",
      },
    ],
    createdAt: "2026-06-15T10:00:00.000Z",
  },
  {
    id: "c2",
    name: "Nicolás Ferreyra",
    phone: "1112345678",
    email: "nferreyra@outlook.com",
    lookingFor: "Departamento 3 ambientes",
    zone: "Núñez",
    budget: "USD 130.000",
    status: "nuevo",
    lastContact: null, // sin contacto
    nextFollowup: "2026-06-28T00:00:00.000Z", // hoy
    notes: "Llega por portal. Busca cerca de colegios.",
    history: [
      {
        id: "h-c2-1",
        type: "nota",
        content: "Lead ingresado vía Zonaprop.",
        createdAt: "2026-06-20T08:00:00.000Z",
      },
    ],
    createdAt: "2026-06-20T08:00:00.000Z",
  },
  {
    id: "c3",
    name: "Julia Fernández",
    phone: "1198001122",
    email: "julia.fz@gmail.com",
    lookingFor: "PH o casa con patio",
    zone: "Villa Urquiza",
    budget: "USD 160.000",
    status: "nuevo",
    lastContact: null, // sin contacto
    nextFollowup: null,
    notes: "",
    history: [
      {
        id: "h-c3-1",
        type: "nota",
        content: "Ingresó formulario de contacto desde Instagram.",
        createdAt: "2026-06-22T16:00:00.000Z",
      },
    ],
    createdAt: "2026-06-22T16:00:00.000Z",
  },

  // ── ADVERTENCIA: 4-7 días ────────────────────────────────────────────────
  {
    id: "c4",
    name: "Hernán Vidal",
    phone: "1143218765",
    email: "hernvidal@yahoo.com.ar",
    lookingFor: "Local comercial 60-80 m²",
    zone: "Caballito",
    budget: "USD 95.000",
    status: "contactado",
    lastContact: "2026-06-22T11:00:00.000Z", // 6 días
    nextFollowup: "2026-06-30T00:00:00.000Z",
    notes: "Tiene local de ropa. Quiere expandirse. Planta baja con vidriera.",
    history: [
      {
        id: "h-c4-2",
        type: "whatsapp",
        content: "Le mandé 2 locales disponibles. Dijo que los va a ver esta semana.",
        createdAt: "2026-06-22T11:00:00.000Z",
      },
      {
        id: "h-c4-1",
        type: "llamada",
        content: "Llamada inicial. Busca local con buena vidriera sobre avenida.",
        createdAt: "2026-06-20T10:00:00.000Z",
      },
    ],
    createdAt: "2026-06-18T09:00:00.000Z",
  },
  {
    id: "c5",
    name: "Sofía Ramos",
    phone: "1198765432",
    email: "sofiaramos@gmail.com",
    lookingFor: "PH o dúplex",
    zone: "Recoleta",
    budget: "USD 180.000",
    status: "visita_programada",
    lastContact: "2026-06-24T15:00:00.000Z", // 4 días
    nextFollowup: "2026-07-02T00:00:00.000Z",
    notes: "Viene de BsAs. Budget firme. Quiere ver opciones el finde.",
    history: [
      {
        id: "h-c5-3",
        type: "visita",
        content: "Visita confirmada para el 02/07 a las 11:00. Thames 874, PH.",
        createdAt: "2026-06-24T15:00:00.000Z",
      },
      {
        id: "h-c5-2",
        type: "whatsapp",
        content: "Propuse 3 propiedades. Quedamos en visitar la semana que viene.",
        createdAt: "2026-06-22T18:00:00.000Z",
      },
      {
        id: "h-c5-1",
        type: "llamada",
        content: "Primera llamada. Muy interesada. Budget confirmado en USD 180K.",
        createdAt: "2026-06-20T14:00:00.000Z",
      },
    ],
    createdAt: "2026-06-19T12:00:00.000Z",
  },

  // ── AL DÍA: 1-3 días ────────────────────────────────────────────────────
  {
    id: "c6",
    name: "Valeria Gómez",
    phone: "1167894321",
    email: "valeria.gomez@gmail.com",
    lookingFor: "Casa con jardín",
    zone: "Belgrano",
    budget: "USD 280.000",
    status: "negociacion",
    lastContact: "2026-06-25T10:00:00.000Z", // 3 días
    nextFollowup: "2026-06-29T00:00:00.000Z",
    notes: "Oferta presentada USD 265K. Vendedor contra-ofertó USD 272K. Esperando respuesta.",
    history: [
      {
        id: "h-c6-4",
        type: "estado",
        content: "Estado cambiado a Negociación.",
        createdAt: "2026-06-25T10:00:00.000Z",
      },
      {
        id: "h-c6-3",
        type: "llamada",
        content: "Presentamos oferta de USD 265K. El vendedor pidió 48hs para responder.",
        createdAt: "2026-06-25T10:00:00.000Z",
      },
      {
        id: "h-c6-2",
        type: "visita",
        content: "Visita realizada. Le encantó la propiedad.",
        createdAt: "2026-06-22T11:00:00.000Z",
      },
      {
        id: "h-c6-1",
        type: "llamada",
        content: "Busca casa con jardín mínimo 150 m². Mínimo 3 dormitorios.",
        createdAt: "2026-06-18T09:00:00.000Z",
      },
    ],
    createdAt: "2026-06-16T11:00:00.000Z",
  },
  {
    id: "c7",
    name: "María Salinas",
    phone: "1144556677",
    email: "mariasalinas@hotmail.com",
    lookingFor: "Departamento 2 ambientes",
    zone: "Flores",
    budget: "USD 75.000",
    status: "oferta_enviada",
    lastContact: "2026-06-26T16:00:00.000Z", // 2 días
    nextFollowup: "2026-06-30T00:00:00.000Z",
    notes: "Oferta enviada por Av. Rivadavia 5500. Espera respuesta del vendedor.",
    history: [
      {
        id: "h-c7-3",
        type: "estado",
        content: "Oferta enviada. Precio: USD 73.000.",
        createdAt: "2026-06-26T16:00:00.000Z",
      },
      {
        id: "h-c7-2",
        type: "visita",
        content: "Visita Av. Rivadavia 5500. Muy conforme con el estado.",
        createdAt: "2026-06-24T11:00:00.000Z",
      },
      {
        id: "h-c7-1",
        type: "llamada",
        content: "Primera llamada. Busca zona Flores o Caballito.",
        createdAt: "2026-06-20T09:00:00.000Z",
      },
    ],
    createdAt: "2026-06-19T14:00:00.000Z",
  },
  {
    id: "c8",
    name: "Ricardo Ponce",
    phone: "1177889900",
    email: "rponce@gmail.com",
    lookingFor: "Departamento 1 ambiente",
    zone: "Almagro",
    budget: "USD 55.000",
    status: "contactado",
    lastContact: "2026-06-27T09:00:00.000Z", // 1 día
    nextFollowup: "2026-07-01T00:00:00.000Z",
    notes: "Inversión. Quiere algo con renta alta. Piso alto preferido.",
    history: [
      {
        id: "h-c8-1",
        type: "llamada",
        content: "Busca monoambiente para alquilar. Renta mínima 5% anual.",
        createdAt: "2026-06-27T09:00:00.000Z",
      },
    ],
    createdAt: "2026-06-27T09:00:00.000Z",
  },
  {
    id: "c9",
    name: "Camila Ortiz",
    phone: "1133445566",
    email: "camilaortiz@gmail.com",
    lookingFor: "Departamento 3 ambientes",
    zone: "Palermo Soho",
    budget: "USD 145.000",
    status: "visita_programada",
    lastContact: "2026-06-28T10:00:00.000Z", // hoy
    nextFollowup: "2026-06-28T00:00:00.000Z",
    notes: "Visita programada para hoy a las 16:00. Av. Santa Fe 3241.",
    history: [
      {
        id: "h-c9-2",
        type: "visita",
        content: "Visita agendada para hoy 28/06 a las 16:00. Av. Santa Fe 3241 Piso 4.",
        createdAt: "2026-06-28T10:00:00.000Z",
      },
      {
        id: "h-c9-1",
        type: "llamada",
        content: "Primera llamada. Busca 3 amb. en Palermo con cochera.",
        createdAt: "2026-06-25T14:00:00.000Z",
      },
    ],
    createdAt: "2026-06-24T11:00:00.000Z",
  },

  // ── CERRADOS ─────────────────────────────────────────────────────────────
  {
    id: "c10",
    name: "Luciana Pérez",
    phone: "1155667788",
    email: "luciana.perez@gmail.com",
    lookingFor: "Departamento 2 ambientes",
    zone: "Recoleta",
    budget: "USD 110.000",
    status: "cerrado",
    lastContact: "2026-06-14T12:00:00.000Z",
    nextFollowup: null,
    notes: "Operación cerrada. Escritura programada para agosto.",
    history: [
      {
        id: "h-c10-3",
        type: "estado",
        content: "¡Operación cerrada! Dpto. Arenales 1823 — USD 108.000. Comisión: $432.000.",
        createdAt: "2026-06-14T12:00:00.000Z",
      },
      {
        id: "h-c10-2",
        type: "llamada",
        content: "Negociación exitosa. Vendedor aceptó USD 108K.",
        createdAt: "2026-06-12T10:00:00.000Z",
      },
      {
        id: "h-c10-1",
        type: "llamada",
        content: "Primera consulta. Busca cerca de la Facultad de Derecho.",
        createdAt: "2026-05-30T09:00:00.000Z",
      },
    ],
    createdAt: "2026-05-30T09:00:00.000Z",
  },
  {
    id: "c11",
    name: "Diego Morales",
    phone: "1188990011",
    email: "diegomorales@yahoo.com.ar",
    lookingFor: "Local comercial",
    zone: "San Telmo",
    budget: "USD 120.000",
    status: "cerrado",
    lastContact: "2026-06-10T14:00:00.000Z",
    nextFollowup: null,
    notes: "Local Defensa 500. Escritura firmada.",
    history: [
      {
        id: "h-c11-2",
        type: "estado",
        content: "Operación cerrada. Local Defensa 500 — USD 118.000.",
        createdAt: "2026-06-10T14:00:00.000Z",
      },
      {
        id: "h-c11-1",
        type: "llamada",
        content: "Interesado en locales en zona turística.",
        createdAt: "2026-05-20T10:00:00.000Z",
      },
    ],
    createdAt: "2026-05-20T10:00:00.000Z",
  },

  // ── PERDIDOS ─────────────────────────────────────────────────────────────
  {
    id: "c12",
    name: "Esteban Cruz",
    phone: "1122334455",
    email: "estebancruz@gmail.com",
    lookingFor: "Departamento 2 ambientes",
    zone: "Boedo",
    budget: "USD 80.000",
    status: "perdido",
    lastContact: "2026-06-10T09:00:00.000Z",
    nextFollowup: null,
    notes: "Compró con otra inmobiliaria. No pudo esperarnos.",
    history: [
      {
        id: "h-c12-3",
        type: "estado",
        content: "Marcado como perdido. Compró con la competencia.",
        createdAt: "2026-06-20T09:00:00.000Z",
      },
      {
        id: "h-c12-2",
        type: "llamada",
        content: "Nos avisó que ya compró con otra inmobiliaria.",
        createdAt: "2026-06-20T09:00:00.000Z",
      },
      {
        id: "h-c12-1",
        type: "llamada",
        content: "Primera consulta. Zona Boedo o Parque Chacabuco.",
        createdAt: "2026-06-01T11:00:00.000Z",
      },
    ],
    createdAt: "2026-06-01T11:00:00.000Z",
  },
  {
    id: "c13",
    name: "Laura Benítez",
    phone: "1199887766",
    email: "",
    lookingFor: "Casa en zona norte GBA",
    zone: "Tigre / San Isidro",
    budget: "USD 220.000",
    status: "perdido",
    lastContact: "2026-06-05T15:00:00.000Z",
    nextFollowup: null,
    notes: "Decidió mudarse al interior del país.",
    history: [
      {
        id: "h-c13-2",
        type: "estado",
        content: "Perdido. Se mudó al interior.",
        createdAt: "2026-06-15T09:00:00.000Z",
      },
      {
        id: "h-c13-1",
        type: "llamada",
        content: "Buscaba casa en GBA norte. Budget amplio.",
        createdAt: "2026-06-05T15:00:00.000Z",
      },
    ],
    createdAt: "2026-06-05T15:00:00.000Z",
  },
];
