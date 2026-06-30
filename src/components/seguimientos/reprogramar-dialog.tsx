"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarClock, X, AlertCircle } from "lucide-react";
import type { Seguimiento } from "@/types/seguimiento";

interface Props {
  seguimiento: Seguimiento | null;
  onConfirm: (id: string, newDate: string) => void;
  onCancel: () => void;
}

function todayYMD(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  borderRadius: 8,
  border: "1.5px solid var(--border)",
  backgroundColor: "var(--surface-3)",
  padding: "8px 12px",
  fontSize: 13,
  color: "var(--text-1)",
  outline: "none",
  transition: "border-color 150ms ease, box-shadow 150ms ease",
};

export function ReprogramarDialog({ seguimiento, onConfirm, onCancel }: Props) {
  const isOpen = seguimiento !== null;
  const today  = todayYMD();
  const [newDate, setNewDate] = useState(today);
  const [error, setError]     = useState("");

  useEffect(() => {
    if (isOpen) {
      setNewDate(today);
      setError("");
    }
  }, [isOpen, today]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onCancel]);

  function handleSubmit() {
    if (!seguimiento) return;
    if (!newDate) {
      setError("Seleccioná una fecha.");
      return;
    }
    onConfirm(seguimiento.id, newDate);
  }

  const currentFormatted = seguimiento
    ? new Date(
        ...(seguimiento.nextFollowUpDate.split("-").map(Number) as [number, number, number])
      ).toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" })
    : "";

  return (
    <AnimatePresence>
      {isOpen && seguimiento && (
        <>
          {/* Overlay */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50"
            style={{
              backgroundColor: "rgba(10, 10, 8, 0.55)",
              backdropFilter: "blur(4px)",
              WebkitBackdropFilter: "blur(4px)",
            }}
            onClick={onCancel}
          />

          {/* Panel */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              key="dialog"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 4 }}
              transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="w-full max-w-[420px]"
              style={{
                backgroundColor: "var(--surface-2)",
                borderRadius: 16,
                boxShadow: "var(--shadow-xl)",
                border: "1px solid var(--border)",
                padding: 24,
              }}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 mb-5">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-[12px]"
                    style={{ backgroundColor: "var(--warning-soft)", boxShadow: "inset 0 1px 2px rgba(255,255,255,0.05)" }}
                  >
                    <CalendarClock strokeWidth={1.75} style={{ height: 20, width: 20, color: "var(--warning)" }} />
                  </div>
                  <div>
                    <h2 className="text-[15px] font-semibold" style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}>
                      Reprogramar seguimiento
                    </h2>
                    <p className="text-[12px]" style={{ color: "var(--text-3)" }}>
                      {seguimiento.clientName}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onCancel}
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
                  aria-label="Cerrar"
                >
                  <X strokeWidth={1.75} style={{ height: 15, width: 15 }} />
                </button>
              </div>

              {/* Field */}
              <div>
                <label className="mb-1.5 block text-[12px] font-medium" style={{ color: "var(--text-2)" }}>
                  Nueva fecha de seguimiento
                </label>
                <input
                  type="date"
                  value={newDate}
                  min={today}
                  onChange={(e) => {
                    setNewDate(e.target.value);
                    setError("");
                  }}
                  style={{
                    ...inputStyle,
                    cursor: "pointer",
                    ...(error
                      ? { borderColor: "var(--danger)", boxShadow: "0 0 0 3px var(--danger-soft)" }
                      : {}),
                  }}
                  onFocus={(e) => {
                    if (!error) {
                      e.currentTarget.style.borderColor = "var(--gold)";
                      e.currentTarget.style.boxShadow = "0 0 0 3px var(--gold-soft)";
                    }
                  }}
                  onBlur={(e) => {
                    if (!error) {
                      e.currentTarget.style.borderColor = "var(--border)";
                      e.currentTarget.style.boxShadow = "none";
                    }
                  }}
                />
                {error && (
                  <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium" style={{ color: "var(--danger)" }}>
                    <AlertCircle strokeWidth={1.75} style={{ height: 12, width: 12 }} />
                    {error}
                  </p>
                )}
                <p className="mt-2 text-[11px] capitalize" style={{ color: "var(--text-3)" }}>
                  Fecha actual: {currentFormatted}
                </p>
              </div>

              {/* Footer */}
              <div className="mt-5 flex gap-2 pt-4" style={{ borderTop: "1px solid var(--border-subtle)" }}>
                <button
                  onClick={onCancel}
                  className="flex-1 rounded-lg py-2 text-[13px] font-medium"
                  style={{
                    backgroundColor: "var(--surface-3)",
                    border: "1px solid var(--border)",
                    color: "var(--text-2)",
                    transition: "background-color 120ms ease",
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-4)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-3)"; }}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSubmit}
                  className="flex-1 rounded-lg py-2 text-[13px] font-semibold"
                  style={{
                    background: "linear-gradient(135deg, var(--gold-hover), var(--gold-active))",
                    color: "var(--on-gold)",
                    boxShadow: "var(--glow-gold)",
                    transition: "opacity 120ms ease",
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = "0.88"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = "1"; }}
                >
                  Reprogramar
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
