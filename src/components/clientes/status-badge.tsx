import { cn } from "@/lib/utils";
import type { ClientStatus } from "@/types/client";

export const STATUS_LABELS: Record<ClientStatus, string> = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  visita_programada: "Visita programada",
  oferta_enviada: "Oferta enviada",
  negociacion: "Negociación",
  cerrado: "Cerrado",
  perdido: "Perdido",
};

interface StatusStyle {
  bg: string;
  text: string;
  dot: string;
}

export const STATUS_CONFIG: Record<ClientStatus, StatusStyle> = {
  nuevo:             { bg: "var(--surface-4)",   text: "var(--text-2)",  dot: "var(--text-3)"  },
  contactado:        { bg: "var(--info-soft)",   text: "var(--info)",    dot: "var(--info)"    },
  visita_programada: { bg: "var(--violet-soft)", text: "var(--violet)",  dot: "var(--violet)"  },
  oferta_enviada:    { bg: "var(--warning-soft)",text: "var(--warning)", dot: "var(--warning)" },
  negociacion:       { bg: "var(--gold-soft)",   text: "var(--gold)",    dot: "var(--gold)"    },
  cerrado:           { bg: "var(--success-soft)",text: "var(--success)", dot: "var(--success)" },
  perdido:           { bg: "var(--danger-soft)", text: "var(--danger)",  dot: "var(--danger)"  },
};

interface StatusBadgeProps {
  status: ClientStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        className
      )}
      style={{ backgroundColor: cfg.bg, color: cfg.text }}
    >
      <span
        className="h-[5px] w-[5px] shrink-0 rounded-full"
        style={{ backgroundColor: cfg.dot }}
      />
      {STATUS_LABELS[status]}
    </span>
  );
}
