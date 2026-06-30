import {
  Home, Users, Phone, FileCheck, Bell, Circle,
  Clock, CheckCircle, CheckCircle2, XCircle,
} from "lucide-react";
import type { EventType, EventStatus } from "@/types/agenda";

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  visita:       "Visita",
  reunion:      "Reunión",
  llamada:      "Llamada",
  firma:        "Firma",
  recordatorio: "Recordatorio",
  otro:         "Otro",
};

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  pendiente:  "Pendiente",
  confirmado: "Confirmado",
  realizado:  "Realizado",
  cancelado:  "Cancelado",
};

interface TypeConfig {
  icon:      React.ElementType;
  iconColor: string;
  iconBg:    string;
  railColor: string;
  chipBg:    string;
  chipText:  string;
}

export const EVENT_TYPE_CONFIG: Record<EventType, TypeConfig> = {
  visita:       { icon: Home,      iconColor: "var(--info)",    iconBg: "var(--info-soft)",    railColor: "var(--info)",    chipBg: "var(--info-soft)",    chipText: "var(--info)"    },
  reunion:      { icon: Users,     iconColor: "var(--violet)",  iconBg: "var(--violet-soft)",  railColor: "var(--violet)",  chipBg: "var(--violet-soft)",  chipText: "var(--violet)"  },
  llamada:      { icon: Phone,     iconColor: "var(--success)", iconBg: "var(--success-soft)", railColor: "var(--success)", chipBg: "var(--success-soft)", chipText: "var(--success)" },
  firma:        { icon: FileCheck, iconColor: "var(--gold)",    iconBg: "var(--gold-soft)",    railColor: "var(--gold)",    chipBg: "var(--gold-soft)",    chipText: "var(--gold)"    },
  recordatorio: { icon: Bell,      iconColor: "var(--warning)", iconBg: "var(--warning-soft)", railColor: "var(--warning)", chipBg: "var(--warning-soft)", chipText: "var(--warning)" },
  otro:         { icon: Circle,    iconColor: "var(--text-3)",  iconBg: "var(--surface-4)",    railColor: "var(--text-4)",  chipBg: "var(--surface-3)",    chipText: "var(--text-3)"  },
};

interface StatusConfig {
  icon:      React.ElementType;
  color:     string;
  bg:        string;
}

export const EVENT_STATUS_CONFIG: Record<EventStatus, StatusConfig> = {
  pendiente:  { icon: Clock,         color: "var(--warning)", bg: "var(--warning-soft)" },
  confirmado: { icon: CheckCircle,   color: "var(--info)",    bg: "var(--info-soft)"    },
  realizado:  { icon: CheckCircle2,  color: "var(--success)", bg: "var(--success-soft)" },
  cancelado:  { icon: XCircle,       color: "var(--danger)",  bg: "var(--danger-soft)"  },
};

/* Keep old export names so existing imports don't break */
export const EVENT_TYPE_STYLES = EVENT_TYPE_CONFIG;

export function EventTypeBadge({ type }: { type: EventType }) {
  const cfg  = EVENT_TYPE_CONFIG[type];
  const Icon = cfg.icon;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap"
      style={{ backgroundColor: cfg.chipBg, color: cfg.chipText }}
    >
      <Icon className="h-3 w-3" strokeWidth={1.75} />
      {EVENT_TYPE_LABELS[type]}
    </span>
  );
}

export function EventStatusBadge({ status }: { status: EventStatus }) {
  const cfg  = EVENT_STATUS_CONFIG[status];
  const Icon = cfg.icon;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap"
      style={{ backgroundColor: cfg.bg, color: cfg.color }}
    >
      <Icon className="h-3 w-3" strokeWidth={1.75} />
      {EVENT_STATUS_LABELS[status]}
    </span>
  );
}

export function EventTypeIcon({
  type,
  size = "md",
}: {
  type:  EventType;
  size?: "sm" | "md" | "lg";
}) {
  const cfg  = EVENT_TYPE_CONFIG[type];
  const Icon = cfg.icon;
  const dims = { sm: { box: "h-6 w-6", icon: "h-3 w-3", r: 7 }, md: { box: "h-8 w-8", icon: "h-4 w-4", r: 8 }, lg: { box: "h-10 w-10", icon: "h-5 w-5", r: 10 } }[size];
  return (
    <div
      className={`flex shrink-0 items-center justify-center ${dims.box}`}
      style={{ backgroundColor: cfg.iconBg, borderRadius: dims.r }}
    >
      <Icon className={dims.icon} strokeWidth={1.75} style={{ color: cfg.iconColor }} />
    </div>
  );
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return `${h} hora${h !== 1 ? "s" : ""}`;
  return `${h}h ${m}min`;
}
