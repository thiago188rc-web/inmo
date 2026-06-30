import type { PropertyType, PropertyOperation, PropertyStatus } from "@/types/property";

export const TYPE_LABELS: Record<PropertyType, string> = {
  casa:          "Casa",
  departamento:  "Departamento",
  local:         "Local",
  terreno:       "Terreno",
  oficina:       "Oficina",
};

const TYPE_CONFIG: Record<PropertyType, { bg: string; text: string; dot: string }> = {
  casa:         { bg: "var(--success-soft)", text: "var(--success)", dot: "var(--success)" },
  departamento: { bg: "var(--info-soft)",    text: "var(--info)",    dot: "var(--info)"    },
  local:        { bg: "var(--warning-soft)", text: "var(--warning)", dot: "var(--warning)" },
  terreno:      { bg: "var(--gold-soft)",    text: "var(--gold)",    dot: "var(--gold)"    },
  oficina:      { bg: "var(--violet-soft)",  text: "var(--violet)",  dot: "var(--violet)"  },
};

export function PropertyTypeBadge({ type }: { type: PropertyType }) {
  const cfg = TYPE_CONFIG[type];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap"
      style={{ backgroundColor: cfg.bg, color: cfg.text }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: cfg.dot }}
      />
      {TYPE_LABELS[type]}
    </span>
  );
}

// ── Status ────────────────────────────────────────────────────

export const STATUS_LABELS: Record<PropertyStatus, string> = {
  disponible: "Disponible",
  reservada:  "Reservada",
  vendida:    "Vendida",
  alquilada:  "Alquilada",
};

const STATUS_CONFIG: Record<PropertyStatus, { bg: string; text: string; dot: string }> = {
  disponible: { bg: "var(--success-soft)", text: "var(--success)", dot: "var(--success)" },
  reservada:  { bg: "var(--warning-soft)", text: "var(--warning)", dot: "var(--warning)" },
  vendida:    { bg: "rgba(0,0,0,0.06)",    text: "var(--text-3)",  dot: "var(--text-4)"  },
  alquilada:  { bg: "var(--info-soft)",    text: "var(--info)",    dot: "var(--info)"    },
};

export function PropertyStatusBadge({ status }: { status: PropertyStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap"
      style={{ backgroundColor: cfg.bg, color: cfg.text }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: cfg.dot }}
      />
      {STATUS_LABELS[status]}
    </span>
  );
}

// ── Operation ─────────────────────────────────────────────────

export const OPERATION_LABELS: Record<PropertyOperation, string> = {
  venta:    "Venta",
  alquiler: "Alquiler",
};

const OPERATION_CONFIG: Record<PropertyOperation, { bg: string; text: string }> = {
  venta:    { bg: "var(--gold-soft)",  text: "var(--gold)"  },
  alquiler: { bg: "var(--info-soft)",  text: "var(--info)"  },
};

export function PropertyOperationBadge({ operation }: { operation: PropertyOperation }) {
  const cfg = OPERATION_CONFIG[operation];
  return (
    <span
      className="inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold tracking-wider whitespace-nowrap uppercase"
      style={{ backgroundColor: cfg.bg, color: cfg.text }}
    >
      {OPERATION_LABELS[operation]}
    </span>
  );
}

// ── Price formatter ────────────────────────────────────────────

export function formatPrice(
  price: string,
  currency: "USD" | "ARS",
  operation: PropertyOperation
): string {
  const suffix = operation === "alquiler" ? "/mes" : "";
  const symbol = currency === "USD" ? "USD " : "$ ";
  return `${symbol}${price}${suffix}`;
}
