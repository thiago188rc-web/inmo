"use client";

import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Clock, CalendarDays, CheckCircle2 } from "lucide-react";
import { useSeguimientos } from "@/contexts/seguimiento-context";

function todayYMD(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function addDays(ymd: string, n: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const date = new Date(y, m - 1, d + n);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

const cards = [
  { key: "hoy",            label: "Para hoy",        icon: Clock,        bg: "var(--info-soft)",    color: "var(--info)"    },
  { key: "vencidos",       label: "Vencidos",        icon: AlertCircle,  bg: "var(--danger-soft)",  color: "var(--danger)",  pulse: true },
  { key: "proximos",       label: "Próximos 7 días", icon: CalendarDays, bg: "var(--warning-soft)", color: "var(--warning)" },
  { key: "completadosHoy", label: "Completados hoy", icon: CheckCircle2, bg: "var(--success-soft)", color: "var(--success)" },
] as const;

export function SeguimientoStatsCards() {
  const { seguimientos } = useSeguimientos();
  const [today, setToday] = useState("2026-06-28");

  useEffect(() => { setToday(todayYMD()); }, []);

  const sevenDays = useMemo(() => addDays(today, 7), [today]);

  const stats = useMemo(
    () => ({
      hoy: seguimientos.filter((s) => s.status !== "realizado" && s.nextFollowUpDate === today).length,
      vencidos: seguimientos.filter((s) => s.status !== "realizado" && s.nextFollowUpDate < today).length,
      proximos: seguimientos.filter(
        (s) => s.status !== "realizado" && s.nextFollowUpDate > today && s.nextFollowUpDate <= sevenDays
      ).length,
      completadosHoy: seguimientos.filter((s) => s.status === "realizado" && s.lastContactDate === today).length,
    }),
    [seguimientos, today, sevenDays]
  );

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card, i) => {
        const Icon = card.icon;
        const value = stats[card.key];
        const showPulse = "pulse" in card && card.pulse && value > 0;

        return (
          <motion.div
            key={card.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.06, ease: [0.25, 0.46, 0.45, 0.94] }}
            whileHover={{ y: -3 }}
            className="group relative overflow-hidden rounded-2xl p-5"
            style={{
              backgroundColor: "var(--surface-2)",
              border: showPulse ? "1px solid var(--danger)" : "1px solid var(--border)",
              boxShadow: showPulse
                ? "var(--hairline-top), 0 0 0 3px var(--danger-soft), var(--shadow-sm)"
                : "var(--hairline-top), var(--shadow-sm)",
              transition: "border-color 200ms ease, box-shadow 200ms ease",
            }}
          >
            <div className="flex items-center justify-between">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-[11px]"
                style={{ backgroundColor: card.bg, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)" }}
              >
                <Icon
                  strokeWidth={1.75}
                  style={{ height: 17, width: 17, color: card.color }}
                  className={showPulse ? "dot-pulse" : ""}
                />
              </div>
              {showPulse && (
                <span
                  className="dot-pulse h-2 w-2 rounded-full"
                  style={{ backgroundColor: "var(--danger)" }}
                />
              )}
            </div>

            <p
              className="mt-4 text-[27px] font-bold mono-data"
              style={{ color: card.color, letterSpacing: "-0.03em", lineHeight: 1 }}
            >
              {value}
            </p>

            <p className="mt-1 text-[12.5px] font-medium" style={{ color: "var(--text-2)" }}>
              {card.label}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
