export type LeadStatus = "nuevo" | "contactado" | "interesado" | "en_negociacion" | "cerrado" | "perdido";
export type VisitStatus = "confirmada" | "pendiente" | "realizada" | "cancelada";
export type OperationStatus = "activa" | "en_negociacion" | "cerrada" | "cancelada";

export interface StatCard {
  id: string;
  title: string;
  value: string | number;
  change: number;
  changeLabel: string;
  icon: string;
  color: "blue" | "gray" | "green" | "amber";
}

export interface ChartDataPoint {
  date: string;
  consultas: number;
}

export interface ActivityItem {
  id: string;
  type: "lead" | "visit" | "property" | "operation";
  title: string;
  description: string;
  time: string;
  avatar?: string;
}

export interface FollowUp {
  id: string;
  clientName: string;
  phone: string;
  lastContact: string;
  daysSince: number;
  status: LeadStatus;
  interest: string;
}

export interface AgendaItem {
  id: string;
  time: string;
  clientName: string;
  property: string;
  address: string;
  status: VisitStatus;
  avatar?: string;
}

export interface User {
  name: string;
  email: string;
  role: string;
  avatar?: string;
  agency: string;
}
