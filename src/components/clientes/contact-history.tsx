"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, MessageCircle, Home, FileText, RefreshCw, Plus, Send } from "lucide-react";
import { useClients } from "@/contexts/clients-context";
import type { ContactEvent, ContactEventType } from "@/types/client";

const EVENT_CONFIG: Record<
  ContactEventType,
  { icon: React.ElementType; label: string; bg: string; color: string }
> = {
  llamada:  { icon: Phone,         label: "Llamada",          bg: "var(--info-soft)",    color: "var(--info)"    },
  whatsapp: { icon: MessageCircle, label: "WhatsApp",         bg: "var(--success-soft)", color: "var(--success)" },
  visita:   { icon: Home,          label: "Visita",           bg: "var(--violet-soft)",  color: "var(--violet)"  },
  nota:     { icon: FileText,      label: "Nota",             bg: "var(--surface-4)",    color: "var(--text-3)"  },
  estado:   { icon: RefreshCw,     label: "Cambio de estado", bg: "var(--warning-soft)", color: "var(--warning)" },
};

function formatEventTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const dayDiff = Math.floor((now.getTime() - date.getTime()) / 86_400_000);
  const time = date.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
  if (dayDiff === 0) return `Hoy, ${time}`;
  if (dayDiff === 1) return `Ayer, ${time}`;
  const dateStr = date.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
  return `${dateStr}, ${time}`;
}

function HistoryItem({ event, isLast }: { event: ContactEvent; isLast: boolean }) {
  const cfg = EVENT_CONFIG[event.type];
  const Icon = cfg.icon;

  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]"
          style={{ backgroundColor: cfg.bg }}
        >
          <Icon className="h-3.5 w-3.5" strokeWidth={1.75} style={{ color: cfg.color }} />
        </div>
        {!isLast && <div className="mt-1 w-px flex-1" style={{ backgroundColor: "var(--border)", minHeight: 14 }} />}
      </div>

      <div className={`min-w-0 ${isLast ? "pb-0" : "pb-4"}`}>
        <div className="flex items-baseline gap-2">
          <span className="text-[11px] font-semibold" style={{ color: cfg.color }}>
            {cfg.label}
          </span>
          <span className="text-[11px] mono-data" style={{ color: "var(--text-3)" }}>
            {formatEventTime(event.createdAt)}
          </span>
        </div>
        <p className="mt-0.5 text-[12px] leading-relaxed" style={{ color: "var(--text-2)" }}>
          {event.content}
        </p>
      </div>
    </div>
  );
}

const EVENT_TYPES: Array<{ type: ContactEventType; label: string; icon: React.ElementType }> = [
  { type: "llamada", label: "Llamada", icon: Phone },
  { type: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { type: "visita", label: "Visita", icon: Home },
  { type: "nota", label: "Nota", icon: FileText },
];

function AddEventForm({ clientId, onAdded }: { clientId: string; onAdded?: () => void }) {
  const { addContactEvent } = useClients();
  const [type, setType] = useState<ContactEventType>("llamada");
  const [content, setContent] = useState("");
  const [open, setOpen] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!content.trim()) return;
    addContactEvent(clientId, type, content.trim());
    setContent("");
    setOpen(false);
    onAdded?.();
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-[12px] font-semibold"
        style={{
          border: "1.5px dashed var(--gold-line)",
          backgroundColor: "var(--gold-soft)",
          color: "var(--gold)",
          transition: "background-color 120ms ease",
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(229,181,103,0.18)"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--gold-soft)"; }}
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={2} />
        Registrar acción
      </button>
    );
  }

  return (
    <AnimatePresence>
      <motion.form
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="rounded-xl p-3"
        style={{ backgroundColor: "var(--surface-3)", border: "1px solid var(--border)" }}
      >
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {EVENT_TYPES.map(({ type: t, label, icon: Icon }) => {
            const active = type === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className="flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: active ? "var(--gold-soft)" : "var(--surface-2)",
                  border: active ? "1px solid var(--gold-line)" : "1px solid var(--border)",
                  color: active ? "var(--gold)" : "var(--text-3)",
                }}
              >
                <Icon className="h-3 w-3" strokeWidth={1.75} />
                {label}
              </button>
            );
          })}
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Descripción de la acción realizada..."
          rows={2}
          autoFocus
          className="w-full resize-none rounded-md px-3 py-2 text-[12px] outline-none"
          style={{
            backgroundColor: "var(--surface-2)",
            border: "1px solid var(--border)",
            color: "var(--text-1)",
          }}
        />

        <div className="mt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => { setOpen(false); setContent(""); }}
            className="rounded-md px-3 py-1.5 text-[12px] font-medium"
            style={{ color: "var(--text-3)" }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!content.trim()}
            className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-semibold disabled:opacity-50"
            style={{
              background: "linear-gradient(135deg, var(--gold-hover), var(--gold-active))",
              color: "var(--on-gold)",
            }}
          >
            <Send className="h-3 w-3" strokeWidth={2} />
            Guardar
          </button>
        </div>
      </motion.form>
    </AnimatePresence>
  );
}

interface ContactHistoryProps {
  clientId: string;
  history: ContactEvent[];
}

export function ContactHistory({ clientId, history }: ContactHistoryProps) {
  return (
    <div
      className="rounded-2xl p-6"
      style={{
        backgroundColor: "var(--surface-2)",
        border: "1px solid var(--border)",
        boxShadow: "var(--hairline-top), var(--shadow-sm)",
      }}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[14px] font-semibold" style={{ color: "var(--text-1)" }}>
          Historial
        </h2>
        <span className="text-[11px] mono-data" style={{ color: "var(--text-3)" }}>
          {history.length} acciones
        </span>
      </div>

      <div className="mb-5">
        <AddEventForm clientId={clientId} />
      </div>

      {history.length === 0 ? (
        <p className="py-4 text-center text-[12px]" style={{ color: "var(--text-3)" }}>
          Sin registros de contacto aún.
        </p>
      ) : (
        <div>
          {history.map((event, i) => (
            <HistoryItem key={event.id} event={event} isLast={i === history.length - 1} />
          ))}
        </div>
      )}
    </div>
  );
}
