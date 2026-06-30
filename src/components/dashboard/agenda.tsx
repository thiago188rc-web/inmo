"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CalendarX } from "lucide-react";
import { useAgenda } from "@/contexts/agenda-context";
import { EventTypeIcon, EVENT_TYPE_CONFIG } from "@/components/agenda/event-badges";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const itemVariants = {
  hidden:  { opacity: 0, x: 8 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

function todayYMD(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function TodayAgenda() {
  const router = useRouter();
  const { events } = useAgenda();
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(todayYMD());
  }, []);

  const todayEvents = useMemo(() => {
    if (!today) return [];
    return events
      .filter((e) => e.date === today && e.status !== "cancelado")
      .sort((a, b) => a.time.localeCompare(b.time))
      .slice(0, 5);
  }, [events, today]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.32, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="rounded-2xl p-6"
      style={{
        backgroundColor: "var(--surface-2)",
        border: "1px solid var(--border)",
        boxShadow: "var(--hairline-top), var(--shadow-sm)",
      }}
    >
      <div className="mb-5 flex items-center justify-between">
        <h2
          className="text-[15px] font-semibold"
          style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}
        >
          Agenda del día
        </h2>
        <button
          onClick={() => router.push("/agenda")}
          className="text-[12px] font-medium"
          style={{ color: "var(--gold)", transition: "color 120ms ease" }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.color = "var(--gold-hover)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.color = "var(--gold)";
          }}
        >
          Ver agenda completa
        </button>
      </div>

      {todayEvents.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-xl py-10 text-center"
          style={{
            border: "1.5px dashed var(--border)",
            backgroundColor: "var(--surface-3)",
          }}
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ backgroundColor: "var(--surface-4)" }}
          >
            <CalendarX className="h-5 w-5" strokeWidth={1.5} style={{ color: "var(--text-4)" }} />
          </div>
          <p className="mt-3 text-[13px] font-medium" style={{ color: "var(--text-3)" }}>
            Sin eventos hoy
          </p>
          <button
            onClick={() => router.push("/agenda")}
            className="mt-1 text-[11px] font-medium"
            style={{ color: "var(--gold)" }}
          >
            Ir a la agenda
          </button>
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-1"
        >
          {todayEvents.map((ev) => {
            const cfg = EVENT_TYPE_CONFIG[ev.type];
            return (
              <motion.div
                key={ev.id}
                variants={itemVariants}
                onClick={() => router.push(`/agenda/${ev.id}`)}
                className="group flex cursor-pointer items-center gap-3 rounded-xl p-2.5"
                style={{ transition: "background-color 150ms ease" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-3)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
                }}
              >
                {/* Time */}
                <span
                  className="w-11 shrink-0 text-[12.5px] font-semibold mono-data"
                  style={{ color: "var(--text-2)" }}
                >
                  {ev.time}
                </span>

                {/* Color rail */}
                <span
                  className="h-9 w-[3px] shrink-0 rounded-full"
                  style={{ backgroundColor: cfg.railColor }}
                />

                {/* Icon */}
                <EventTypeIcon type={ev.type} size="sm" />

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold" style={{ color: "var(--text-1)" }}>
                    {ev.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11.5px]" style={{ color: "var(--text-3)" }}>
                    {ev.propertyTitle || ev.clientName || "—"}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </motion.div>
  );
}
