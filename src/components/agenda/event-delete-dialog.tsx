"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";
import type { AgendaEvent } from "@/types/agenda";

interface EventDeleteDialogProps {
  event:     AgendaEvent | null;
  onConfirm: () => void;
  onCancel:  () => void;
}

export function EventDeleteDialog({ event, onConfirm, onCancel }: EventDeleteDialogProps) {
  return (
    <AnimatePresence>
      {event && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50"
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.65)",
              backdropFilter: "blur(4px)",
              WebkitBackdropFilter: "blur(4px)",
            }}
            onClick={onCancel}
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              key="dialog"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 4 }}
              transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="w-full max-w-sm"
              style={{
                backgroundColor: "var(--surface-2)",
                borderRadius: 16,
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-xl)",
                padding: 24,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-[12px]"
                    style={{
                      backgroundColor: "var(--danger-soft)",
                      boxShadow: "inset 0 1px 2px rgba(255,255,255,0.05)",
                    }}
                  >
                    <AlertTriangle
                      strokeWidth={1.75}
                      style={{ height: 20, width: 20, color: "var(--danger)" }}
                    />
                  </div>
                  <div>
                    <h3
                      className="text-[15px] font-semibold"
                      style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}
                    >
                      Eliminar evento
                    </h3>
                    <p className="mt-0.5 text-[12px]" style={{ color: "var(--text-3)" }}>
                      Esta acción no se puede deshacer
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
                >
                  <X strokeWidth={1.75} style={{ height: 15, width: 15 }} />
                </button>
              </div>

              {/* Body */}
              <div
                className="rounded-lg px-4 py-3 mb-5"
                style={{
                  backgroundColor: "var(--surface-3)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <p className="text-[13px] font-medium" style={{ color: "var(--text-1)" }}>
                  {event.title}
                </p>
                {event.clientName && (
                  <p className="mt-0.5 text-[12px]" style={{ color: "var(--text-3)" }}>
                    {event.clientName}
                  </p>
                )}
              </div>

              {/* Footer */}
              <div
                className="flex gap-2 pt-4"
                style={{ borderTop: "1px solid var(--border-subtle)" }}
              >
                <button
                  onClick={onCancel}
                  className="flex-1 rounded-lg py-2 text-[13px] font-medium"
                  style={{
                    backgroundColor: "var(--surface-3)",
                    border: "1px solid var(--border)",
                    color: "var(--text-2)",
                    transition: "background-color 120ms ease",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-4)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-3)";
                  }}
                >
                  Cancelar
                </button>
                <button
                  onClick={onConfirm}
                  className="flex-1 rounded-lg py-2 text-[13px] font-semibold text-white"
                  style={{
                    backgroundColor: "var(--danger)",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
                    transition: "opacity 120ms ease",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.opacity = "0.88";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.opacity = "1";
                  }}
                >
                  Eliminar evento
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
