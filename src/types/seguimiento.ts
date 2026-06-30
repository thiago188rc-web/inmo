export type SeguimientoPriority = "alta" | "media" | "baja";
export type SeguimientoStatus = "pendiente" | "realizado";

export interface Seguimiento {
  id: string;
  clientName: string;
  clientPhone: string;
  propertyId: string | null;
  propertyTitle: string | null;
  status: SeguimientoStatus;
  priority: SeguimientoPriority;
  lastContactDate: string;
  lastContactNote: string;
  nextFollowUpDate: string;
  createdAt: string;
}

export type SeguimientoUpdateData = Partial<Omit<Seguimiento, "id" | "createdAt">>;
