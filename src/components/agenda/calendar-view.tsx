"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { EVENT_TYPE_CONFIG, EVENT_TYPE_LABELS } from "./event-badges";
import type { AgendaEvent } from "@/types/agenda";

const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

const DAY_HEADERS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

function toYMD(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function todayYMD(): string { return toYMD(new Date()); }

function getMonthGrid(year: number, month: number): Date[] {
  const firstDay    = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay + 6) % 7;
  const totalCells  = Math.ceil((startOffset + daysInMonth) / 7) * 7;
  const result: Date[] = [];
  for (let i = 0; i < totalCells; i++) {
    result.push(new Date(year, month, 1 - startOffset + i));
  }
  return result;
}

interface CalendarViewProps {
  events:         AgendaEvent[];
  currentDate:    Date;
  selectedDate:   string | null;
  onDayClick:     (date: string) => void;
  onMonthChange:  (dir: -1 | 1) => void;
}

export function CalendarView({
  events,
  currentDate,
  selectedDate,
  onDayClick,
  onMonthChange,
}: CalendarViewProps) {
  const year  = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const today = todayYMD();
  const grid  = useMemo(() => getMonthGrid(year, month), [year, month]);

  const eventsByDate = useMemo(() => {
    const map: Record<string, AgendaEvent[]> = {};
    for (const ev of events) {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    }
    return map;
  }, [events]);

  const navBtn = (dir: -1 | 1, icon: React.ReactNode) => (
    <button
      onClick={() => onMonthChange(dir)}
      className="flex h-7 w-7 items-center justify-center rounded-md"
      style={{ color: "var(--text-3)", transition: "background-color 120ms ease, color 120ms ease" }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.backgroundColor = "var(--surface-3)";
        el.style.color = "var(--text-2)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.backgroundColor = "transparent";
        el.style.color = "var(--text-3)";
      }}
    >
      {icon}
    </button>
  );

  return (
    <div
      className="flex flex-col overflow-hidden rounded-2xl"
      style={{
        backgroundColor: "var(--surface-2)",
        border: "1px solid var(--border)",
        boxShadow: "var(--hairline-top), var(--shadow-sm)",
      }}
    >
      {/* Month navigation */}
      <div
        className="flex items-center justify-between px-5 py-3.5"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <h2
          className="text-[14px] font-semibold"
          style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}
        >
          {MONTH_NAMES[month]}{" "}
          <span className="font-mono" style={{ color: "var(--text-3)", fontWeight: 400 }}>
            {year}
          </span>
        </h2>
        <div className="flex items-center gap-1">
          {navBtn(-1, <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />)}
          {navBtn(1,  <ChevronRight className="h-4 w-4" strokeWidth={1.75} />)}
        </div>
      </div>

      {/* Day headers */}
      <div
        className="grid grid-cols-7"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        {DAY_HEADERS.map((d) => (
          <div
            key={d}
            className="py-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.06em]"
            style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}
          >
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 flex-1 auto-rows-fr">
        {grid.map((day, i) => {
          const ymd            = toYMD(day);
          const isCurrentMonth = day.getMonth() === month;
          const isToday        = ymd === today;
          const isSelected     = ymd === selectedDate;
          const dayEvents      = (eventsByDate[ymd] ?? []).sort((a, b) => a.time.localeCompare(b.time));
          const visibleEvents  = dayEvents.slice(0, 3);
          const extra          = dayEvents.length - visibleEvents.length;
          const isLastRow      = Math.floor(i / 7) === Math.floor((grid.length - 1) / 7);
          const isLastCol      = i % 7 === 6;

          return (
            <motion.div
              key={ymd}
              onClick={() => onDayClick(ymd)}
              className="relative min-h-[90px] cursor-pointer p-1.5"
              style={{
                borderBottom: isLastRow ? "none" : "1px solid var(--border-subtle)",
                borderRight:  isLastCol ? "none" : "1px solid var(--border-subtle)",
                backgroundColor: isSelected
                  ? "var(--gold-soft)"
                  : !isCurrentMonth
                  ? "transparent"
                  : "transparent",
                transition: "background-color 120ms ease",
              }}
              whileHover={{
                backgroundColor: isSelected
                  ? "var(--gold-soft)"
                  : "var(--surface-3)",
              }}
            >
              {/* Day number */}
              <div className="flex justify-end">
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-semibold mono-data"
                  style={{
                    backgroundColor: isToday ? "var(--gold)" : "transparent",
                    color: isToday
                      ? "var(--on-gold)"
                      : isCurrentMonth
                      ? "var(--text-1)"
                      : "var(--text-4)",
                  }}
                >
                  {day.getDate()}
                </span>
              </div>

              {/* Event chips */}
              <div className="mt-1 space-y-0.5">
                {visibleEvents.map((ev) => {
                  const cfg = EVENT_TYPE_CONFIG[ev.type];
                  return (
                    <div
                      key={ev.id}
                      className="flex items-center gap-1 rounded px-1 py-0.5"
                      style={{
                        backgroundColor: cfg.chipBg,
                        borderLeft: `2px solid ${cfg.railColor}`,
                        opacity: ev.status === "cancelado" ? 0.4 : 1,
                      }}
                    >
                      <span
                        className="truncate text-[10px] font-medium leading-tight"
                        style={{ color: cfg.chipText }}
                      >
                        <span className="mono-data">{ev.time}</span>{" "}
                        {ev.clientName || EVENT_TYPE_LABELS[ev.type]}
                      </span>
                    </div>
                  );
                })}
                {extra > 0 && (
                  <p
                    className="px-1 text-[10px] font-medium mono-data"
                    style={{ color: "var(--text-3)" }}
                  >
                    +{extra} más
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
