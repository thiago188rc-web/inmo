"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Plus, Calendar, LayoutGrid } from "lucide-react";
import { useAgenda } from "@/contexts/agenda-context";
import { CalendarView } from "@/components/agenda/calendar-view";
import { WeekView } from "@/components/agenda/week-view";
import { DayPanel } from "@/components/agenda/day-panel";
import { EventForm } from "@/components/agenda/event-form";
import { EventDeleteDialog } from "@/components/agenda/event-delete-dialog";
import type { AgendaEvent } from "@/types/agenda";

type View = "mes" | "semana";

function toYMD(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function AgendaPage() {
  const { events, deleteEvent } = useAgenda();

  // Hydration-safe current date
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 5, 28));
  useEffect(() => { setCurrentDate(new Date()); }, []);

  const [view, setView] = useState<View>("mes");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formDate, setFormDate] = useState<string | undefined>(undefined);
  const [editingEvent, setEditingEvent] = useState<AgendaEvent | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<AgendaEvent | null>(null);

  const handleDayClick = useCallback((date: string) => {
    setSelectedDate((prev) => (prev === date ? null : date));
  }, []);

  const handleMonthChange = useCallback((dir: -1 | 1) => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() + dir);
      return d;
    });
  }, []);

  const handleWeekChange = useCallback((dir: -1 | 1) => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + dir * 7);
      return d;
    });
  }, []);

  const handleNewEvent = useCallback((date?: string) => {
    setFormDate(date);
    setEditingEvent(null);
    setFormOpen(true);
  }, []);

  const handleEditEvent = useCallback((ev: AgendaEvent) => {
    setEditingEvent(ev);
    setFormOpen(true);
  }, []);

  const handleFormClose = useCallback(() => {
    setFormOpen(false);
    setEditingEvent(null);
    setFormDate(undefined);
  }, []);

  const dayPanelEvents = useMemo(
    () => (selectedDate ? events.filter((e) => e.date === selectedDate) : []),
    [events, selectedDate]
  );

  const todayYMD = toYMD(new Date());

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold" style={{ color: "var(--text-1)", letterSpacing: "-0.02em" }}>
            Agenda
          </h1>
          <p className="mt-0.5 text-[13px]" style={{ color: "var(--text-3)" }}>
            <span className="mono-data">{events.length}</span> eventos ·{" "}
            <span className="mono-data">{events.filter((e) => e.date === todayYMD).length}</span> hoy
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div
            className="flex rounded-lg p-1"
            style={{
              backgroundColor: "var(--surface-3)",
              border: "1px solid var(--border)",
            }}
          >
            {(["mes", "semana"] as View[]).map((v) => {
              const Icon   = v === "mes" ? LayoutGrid : Calendar;
              const active = view === v;
              return (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-medium capitalize"
                  style={{
                    backgroundColor: active ? "var(--surface-1)" : "transparent",
                    color:           active ? "var(--text-1)"    : "var(--text-3)",
                    boxShadow:       active ? "var(--shadow-sm)"  : "none",
                    transition:      "all 150ms ease",
                  }}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {v === "mes" ? "Mes" : "Semana"}
                </button>
              );
            })}
          </div>

          {/* Today button */}
          <button
            onClick={() => setCurrentDate(new Date())}
            className="rounded-lg px-3 py-2 text-[12px] font-medium"
            style={{
              backgroundColor: "var(--surface-2)",
              border: "1px solid var(--border)",
              color: "var(--text-2)",
              transition: "background-color 120ms ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-3)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-2)";
            }}
          >
            Hoy
          </button>

          {/* New event */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleNewEvent()}
            className="flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-semibold"
            style={{
              background:  "linear-gradient(135deg, var(--gold-hover), var(--gold-active))",
              color:       "var(--on-gold)",
              boxShadow:   "var(--glow-gold)",
            }}
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            Nuevo evento
          </motion.button>
        </div>
      </div>

      {/* Calendar / Week view */}
      <motion.div
        key={view}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        {view === "mes" ? (
          <CalendarView
            events={events}
            currentDate={currentDate}
            selectedDate={selectedDate}
            onDayClick={handleDayClick}
            onMonthChange={handleMonthChange}
          />
        ) : (
          <WeekView
            events={events}
            currentDate={currentDate}
            selectedDate={selectedDate}
            onDayClick={handleDayClick}
            onWeekChange={handleWeekChange}
          />
        )}
      </motion.div>

      {/* Overlays */}
      <DayPanel
        date={selectedDate}
        events={dayPanelEvents}
        onClose={() => setSelectedDate(null)}
        onNewEvent={handleNewEvent}
        onEditEvent={handleEditEvent}
        onDeleteEvent={setDeletingEvent}
      />

      <EventForm
        isOpen={formOpen}
        event={editingEvent}
        prefilledDate={formDate}
        onClose={handleFormClose}
      />

      <EventDeleteDialog
        event={deletingEvent}
        onConfirm={() => {
          if (deletingEvent) deleteEvent(deletingEvent.id);
          setDeletingEvent(null);
        }}
        onCancel={() => setDeletingEvent(null)}
      />
    </div>
  );
}
