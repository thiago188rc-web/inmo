export type EventType =
  | "visita"
  | "reunion"
  | "llamada"
  | "firma"
  | "recordatorio"
  | "otro";

export type EventStatus =
  | "pendiente"
  | "confirmado"
  | "realizado"
  | "cancelado";

export interface AgendaEvent {
  id: string;
  title: string;
  type: EventType;
  status: EventStatus;
  date: string;        // YYYY-MM-DD
  time: string;        // HH:MM
  duration: number;    // minutes
  clientName: string;
  clientPhone: string;
  propertyId: string | null;
  propertyTitle: string | null;
  description: string;
  notes: string;
  createdAt: string;   // ISO
}

export type AgendaEventFormData = Omit<AgendaEvent, "id" | "createdAt">;
