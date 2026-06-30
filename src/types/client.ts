export type ClientStatus =
  | "nuevo"
  | "contactado"
  | "visita_programada"
  | "oferta_enviada"
  | "negociacion"
  | "cerrado"
  | "perdido";

export type ContactEventType = "llamada" | "whatsapp" | "visita" | "nota" | "estado";

export interface ContactEvent {
  id: string;
  type: ContactEventType;
  content: string;
  createdAt: string; // ISO string
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  lookingFor: string;
  zone: string;
  budget: string;
  status: ClientStatus;
  lastContact: string | null; // ISO string — auto-managed
  nextFollowup: string | null; // ISO string
  notes: string;
  history: ContactEvent[];
  createdAt: string; // ISO string
}

export type ClientFormData = {
  name: string;
  phone: string;
  email: string;
  lookingFor: string;
  zone: string;
  budget: string;
  status: ClientStatus;
  nextFollowup: string | null;
  notes: string;
};
