import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ClientStatus } from "@/types/client";

export function daysSince(iso: string | null): number {
  if (!iso) return 9999;
  const diff = Date.now() - new Date(iso).getTime();
  return Math.max(0, Math.floor(diff / 86_400_000));
}

export type UrgencyLevel = "critical" | "warning" | "ok" | "inactive";

export function getUrgency(days: number, status: ClientStatus): UrgencyLevel {
  if (status === "cerrado" || status === "perdido") return "inactive";
  if (days >= 7 || days === 9999) return "critical";
  if (days >= 4) return "warning";
  return "ok";
}

function formatLastContact(iso: string | null): string {
  if (!iso) return "Sin contacto";
  const days = daysSince(iso);
  if (days === 0) return "Hoy";
  if (days === 1) return "Ayer";
  return `hace ${days} días`;
}

const LEVEL_COLOR: Record<UrgencyLevel, string> = {
  critical: "var(--danger)",
  warning: "var(--warning)",
  ok: "var(--text-2)",
  inactive: "var(--text-3)",
};

interface UrgencyIndicatorProps {
  lastContact: string | null;
  status: ClientStatus;
  className?: string;
}

export function UrgencyIndicator({ lastContact, status, className }: UrgencyIndicatorProps) {
  const days = daysSince(lastContact);
  const level = getUrgency(days, status);

  return (
    <div
      className={cn("flex items-center gap-1.5 text-[12px] font-medium mono-data", className)}
      style={{ color: LEVEL_COLOR[level] }}
    >
      <Clock className="h-3 w-3 shrink-0" strokeWidth={1.75} />
      <span>{formatLastContact(lastContact)}</span>
    </div>
  );
}

export function NextFollowupCell({ date }: { date: string | null }) {
  if (!date) return <span className="text-[12px]" style={{ color: "var(--text-4)" }}>—</span>;

  const [y, m, d] = date.split("T")[0].split("-");
  const label = `${d}/${m}/${y}`;

  const followupDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isOverdue = followupDate < today;
  const isToday = followupDate.toDateString() === today.toDateString();

  if (isOverdue)
    return (
      <span
        className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold"
        style={{ backgroundColor: "var(--danger-soft)", color: "var(--danger)" }}
      >
        Vencido
      </span>
    );
  if (isToday)
    return (
      <span
        className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold"
        style={{ backgroundColor: "var(--gold-soft)", color: "var(--gold)" }}
      >
        Hoy
      </span>
    );
  return <span className="text-[12px] mono-data" style={{ color: "var(--text-2)" }}>{label}</span>;
}
