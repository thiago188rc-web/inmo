"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { EventTypeIcon, EventStatusBadge } from "./event-badges";
import type { AgendaEvent } from "@/types/agenda";

const SHORT_DAYS   = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MONTH_SHORT  = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];

function toYMD(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getWeekDays(date: Date): Date[] {
  const day = date.getDay();
  const mondayOffset = (day + 6) % 7;
  const monday = new Date(date);
  monday.setDate(date.getDate() - mondayOffset);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

function formatWeekRange(days: Date[]): string {
  const first = days[0];
  const last  = days[6];
  if (first.getMonth() === last.getMonth()) {
    return `${first.getDate()}–${last.getDate()} de ${MONTH_SHORT[first.getMonth()]} ${first.getFullYear()}`;
  }
  return `${first.getDate()} ${MONTH_SHORT[first.getMonth()]} – ${last.getDate()} ${MONTH_SHORT[last.getMonth()]} ${last.getFullYear()}`;
}

interface WeekViewProps {
  events:       AgendaEvent[];
  currentDate:  Date;
  selectedDate: string | null;
  onDayClick:   (date: string) => void;
  onWeekChange: (dir: -1 | 1) => void;
}

export function WeekView({
  events, currentDate, selectedDate, onDayClick, onWeekChange,
}: WeekViewProps) {
  const router   = useRouter();
  const today    = toYMD(new Date());
  const weekDays = useMemo(() => getWeekDays(currentDate), [currentDate]);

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
      onClick={() => onWeekChange(dir)}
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
      {/* Week navigation */}
      <div
        className="flex items-center justify-between px-5 py-3.5"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <h2
          className="text-[14px] font-semibold capitalize"
          style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}
        >
          {formatWeekRange(weekDays)}
        </h2>
        <div className="flex items-center gap-1">
          {navBtn(-1, <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />)}
          {navBtn(1,  <ChevronRight className="h-4 w-4" strokeWidth={1.75} />)}
        </div>
      </div>

      {/* Day columns */}
      <div
        className="grid grid-cols-7 overflow-x-auto"
        style={{ borderTop: "none" }}
      >
        {weekDays.map((day, i) => {
          const ymd      = toYMD(day);
          const isToday  = ymd === today;
          const isSel    = ymd === selectedDate;
          const dayEvents = (eventsByDate[ymd] ?? []).sort((a, b) => a.time.localeCompare(b.time));
          const isLastCol = i === 6;

          return (
            <div
              key={ymd}
              className="flex min-h-[320px] flex-col"
              style={{
                borderRight: isLastCol ? "none" : "1px solid var(--border-subtle)",
              }}
            >
              {/* Column header */}
              <button
                onClick={() => onDayClick(ymd)}
                className="flex flex-col items-center px-2 py-3 text-center"
                style={{
                  borderBottom: "1px solid var(--border)",
                  backgroundColor: isSel ? "var(--gold-soft)" : "transparent",
                  transition: "background-color 120ms ease",
                }}
                onMouseEnter={(e) => {
                  if (!isSel) (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-3)";
                }}
                onMouseLeave={(e) => {
                  if (!isSel) (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
                }}
              >
                <span
                  className="text-[10px] font-semibold uppercase tracking-[0.06em]"
                  style={{
                    color: isToday ? "var(--gold)" : "var(--text-3)",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  {SHORT_DAYS[i]}
                </span>
                <span
                  className="mt-1 flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-bold mono-data"
                  style={{
                    backgroundColor: isToday ? "var(--gold)" : "transparent",
                    color: isToday ? "var(--on-gold)" : "var(--text-1)",
                  }}
                >
                  {day.getDate()}
                </span>
              </button>

              {/* Events */}
              <div className="flex-1 overflow-y-auto p-2 scrollbar-hide">
                {dayEvents.length === 0 ? (
                  <button
                    onClick={() => onDayClick(ymd)}
                    className="flex w-full items-center justify-center py-4 transition-colors"
                    style={{ color: "var(--text-4)" }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.color = "var(--text-3)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.color = "var(--text-4)";
                    }}
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                ) : (
                  <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
                    className="space-y-1.5"
                  >
                    {dayEvents.map((ev) => (
                      <motion.div
                        key={ev.id}
                        variants={{
                          hidden:   { opacity: 0, y: 4 },
                          visible:  { opacity: 1, y: 0, transition: { duration: 0.18, ease: "easeOut" } },
                        }}
                        onClick={() => router.push(`/agenda/${ev.id}`)}
                        className="group cursor-pointer rounded-lg p-2"
                        style={{
                          backgroundColor: "var(--surface-3)",
                          border: "1px solid var(--border-subtle)",
                          opacity: ev.status === "cancelado" ? 0.4 : 1,
                          transition: "box-shadow 140ms ease",
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-sm)";
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.boxShadow = "none";
                        }}
                      >
                        <div className="flex items-start gap-1.5">
                          <EventTypeIcon type={ev.type} size="sm" />
                          <div className="min-w-0 flex-1">
                            <p
                              className="truncate text-[11px] font-semibold leading-tight"
                              style={{ color: "var(--text-1)" }}
                            >
                              {ev.title}
                            </p>
                            <p className="mono-data text-[10px] font-bold mt-0.5" style={{ color: "var(--gold)" }}>
                              {ev.time}
                            </p>
                            {ev.clientName && (
                              <p className="truncate text-[10px] mt-0.5" style={{ color: "var(--text-3)" }}>
                                {ev.clientName}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="mt-1.5">
                          <EventStatusBadge status={ev.status} />
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
