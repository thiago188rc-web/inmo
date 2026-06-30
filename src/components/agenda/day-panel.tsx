"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Edit2, Trash2, ChevronRight, CalendarX } from "lucide-react";
import {
  EventTypeIcon,
  EventStatusBadge,
  formatDuration,
} from "./event-badges";
import type { AgendaEvent } from "@/types/agenda";

const DAY_NAMES   = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const MONTH_NAMES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];

function formatPanelDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return `${DAY_NAMES[date.getDay()]}, ${d} de ${MONTH_NAMES[m - 1]} de ${y}`;
}

function isToday(dateStr: string): boolean {
  const t = new Date();
  const ts = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;
  return dateStr === ts;
}

interface DayPanelProps {
  date:          string | null;
  events:        AgendaEvent[];
  onClose:       () => void;
  onNewEvent:    (date: string) => void;
  onEditEvent:   (event: AgendaEvent) => void;
  onDeleteEvent: (event: AgendaEvent) => void;
}

export function DayPanel({
  date, events, onClose, onNewEvent, onEditEvent, onDeleteEvent,
}: DayPanelProps) {
  const router = useRouter();

  useEffect(() => {
    if (!date) return;
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [date, onClose]);

  const sorted  = [...events].sort((a, b) => a.time.localeCompare(b.time));
  const dayIsToday = date ? isToday(date) : false;

  return (
    <AnimatePresence>
      {date && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-30"
            style={{ backgroundColor: "rgba(0,0,0,0.3)", backdropFilter: "blur(2px)" }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            key="panel"
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 z-40 flex h-full w-full max-w-[360px] flex-col"
            style={{
              backgroundColor: "var(--surface-2)",
              borderLeft: "1px solid var(--border)",
              boxShadow: "var(--shadow-lg)",
            }}
          >
            {/* Header */}
            <div
              className="flex items-start justify-between px-5 py-4"
              style={{ borderBottom: "1px solid var(--border)" }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <h2
                    className="text-[14px] font-semibold"
                    style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}
                  >
                    {dayIsToday ? "Hoy" : formatPanelDate(date).split(",")[0]}
                  </h2>
                  {dayIsToday && (
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{ backgroundColor: "var(--gold-soft)", color: "var(--gold)" }}
                    >
                      HOY
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] capitalize" style={{ color: "var(--text-3)" }}>
                  {dayIsToday
                    ? formatPanelDate(date)
                    : formatPanelDate(date).replace(/^[^,]+, /, "")}
                </p>
              </div>
              <button
                onClick={onClose}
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
                <X strokeWidth={1.75} className="h-4 w-4" />
              </button>
            </div>

            {/* New event button */}
            <div className="px-5 py-3" style={{ borderBottom: "1px solid var(--border)" }}>
              <button
                onClick={() => onNewEvent(date)}
                className="flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-[12px] font-semibold"
                style={{
                  border: "1.5px dashed var(--gold-line)",
                  backgroundColor: "var(--gold-soft)",
                  color: "var(--gold)",
                  transition: "background-color 120ms ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(229,181,103,0.18)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "var(--gold-soft)";
                }}
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                Nuevo evento
              </button>
            </div>

            {/* Events list */}
            <div className="flex-1 overflow-y-auto scrollbar-hide">
              {sorted.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div
                    className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: "var(--surface-3)" }}
                  >
                    <CalendarX className="h-4 w-4" strokeWidth={1.5} style={{ color: "var(--text-4)" }} />
                  </div>
                  <p className="text-[13px] font-medium" style={{ color: "var(--text-3)" }}>
                    Sin eventos
                  </p>
                  <p className="mt-1 text-[11px]" style={{ color: "var(--text-4)" }}>
                    No hay nada programado para este día
                  </p>
                </div>
              ) : (
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
                  className="space-y-1.5 p-3"
                >
                  {sorted.map((ev) => (
                    <motion.div
                      key={ev.id}
                      variants={{
                        hidden:   { opacity: 0, x: 12 },
                        visible:  { opacity: 1, x: 0, transition: { duration: 0.2 } },
                      }}
                      className="group relative rounded-xl p-3"
                      style={{
                        backgroundColor: "var(--surface-3)",
                        border: "1px solid var(--border-subtle)",
                        opacity: ev.status === "cancelado" ? 0.5 : 1,
                        transition: "box-shadow 140ms ease",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-sm)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.boxShadow = "none";
                      }}
                    >
                      {/* Main content */}
                      <div
                        className="flex cursor-pointer items-start gap-3"
                        onClick={() => router.push(`/agenda/${ev.id}`)}
                      >
                        <EventTypeIcon type={ev.type} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12px] font-semibold" style={{ color: "var(--text-1)" }}>
                            {ev.title}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2 flex-wrap">
                            <span className="mono-data text-[11px] font-bold" style={{ color: "var(--gold)" }}>
                              {ev.time}
                            </span>
                            <span className="text-[11px]" style={{ color: "var(--text-3)" }}>
                              · {formatDuration(ev.duration)}
                            </span>
                            {ev.clientName && (
                              <span className="truncate text-[11px]" style={{ color: "var(--text-3)" }}>
                                · {ev.clientName}
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronRight
                          className="h-3.5 w-3.5 shrink-0 mt-0.5 transition-colors"
                          strokeWidth={1.75}
                          style={{ color: "var(--text-4)" }}
                        />
                      </div>

                      {/* Status + actions row */}
                      <div className="mt-2.5 flex items-center justify-between">
                        <EventStatusBadge status={ev.status} />
                        <div className="flex items-center gap-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                          {[
                            { icon: Edit2, action: () => onEditEvent(ev), danger: false },
                            { icon: Trash2, action: () => onDeleteEvent(ev), danger: true },
                          ].map(({ icon: Icon, action, danger }) => (
                            <button
                              key={danger ? "del" : "edit"}
                              onClick={(e) => { e.stopPropagation(); action(); }}
                              className="flex h-6 w-6 items-center justify-center rounded-md"
                              style={{
                                color: danger ? "var(--danger)" : "var(--text-3)",
                                transition: "background-color 120ms ease",
                              }}
                              onMouseEnter={(e) => {
                                (e.currentTarget as HTMLElement).style.backgroundColor = danger
                                  ? "var(--danger-soft)"
                                  : "var(--surface-4)";
                              }}
                              onMouseLeave={(e) => {
                                (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
                              }}
                            >
                              <Icon className="h-3 w-3" strokeWidth={1.75} />
                            </button>
                          ))}
                        </div>
                      </div>

                      {ev.propertyTitle && (
                        <p className="mt-1.5 truncate text-[10px]" style={{ color: "var(--text-3)" }}>
                          {ev.propertyTitle}
                        </p>
                      )}
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>

            {/* Footer */}
            {sorted.length > 0 && (
              <div
                className="px-5 py-3 text-center text-[11px] mono-data"
                style={{ borderTop: "1px solid var(--border)", color: "var(--text-3)" }}
              >
                {sorted.length} {sorted.length === 1 ? "evento" : "eventos"}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
