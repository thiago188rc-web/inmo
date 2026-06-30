"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useAgenda } from "@/contexts/agenda-context";
import { useProperties } from "@/contexts/properties-context";
import { EVENT_TYPE_LABELS, EVENT_STATUS_LABELS, EVENT_TYPE_CONFIG } from "./event-badges";
import type {
  AgendaEvent,
  AgendaEventFormData,
  EventType,
  EventStatus,
} from "@/types/agenda";

const TYPES: EventType[]     = ["visita", "reunion", "llamada", "firma", "recordatorio", "otro"];
const STATUSES: EventStatus[] = ["pendiente", "confirmado", "realizado", "cancelado"];
const DURATIONS               = [
  { value: 15,  label: "15 min"     },
  { value: 30,  label: "30 min"     },
  { value: 45,  label: "45 min"     },
  { value: 60,  label: "1 hora"     },
  { value: 90,  label: "1 h 30 min" },
  { value: 120, label: "2 horas"    },
  { value: 180, label: "3 horas"    },
];

function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function makeEmpty(prefilledDate?: string): AgendaEventFormData {
  return {
    title: "", type: "visita", status: "pendiente",
    date: prefilledDate ?? "", time: "10:00", duration: 60,
    clientName: "", clientPhone: "", propertyId: null, propertyTitle: null,
    description: "", notes: "",
  };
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
  appearance: "none" as const,
};

const inputErrorStyle: React.CSSProperties = { ...inputStyle, borderColor: "var(--danger)" };

function SectionTitle({ children }: { children: string }) {
  return (
    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.06em]"
      style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}>
      {children}
    </p>
  );
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="mb-1.5 block text-[12px] font-medium" style={{ color: "var(--text-2)" }}>
      {children}
      {required && <span className="ml-0.5" style={{ color: "var(--danger)" }}>*</span>}
    </label>
  );
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="mt-1 text-[11px]" style={{ color: "var(--danger)" }}>{msg}</p>;
}

interface EventFormProps {
  isOpen:         boolean;
  event:          AgendaEvent | null;
  prefilledDate?: string;
  onClose:        () => void;
}

export function EventForm({ isOpen, event, prefilledDate, onClose }: EventFormProps) {
  const { addEvent, updateEvent } = useAgenda();
  const { properties }            = useProperties();
  const [form,       setForm]     = useState<AgendaEventFormData>(makeEmpty(prefilledDate));
  const [errors,     setErrors]   = useState<Partial<Record<keyof AgendaEventFormData, string>>>({});
  const [saving,     setSaving]   = useState(false);
  const [clientDate, setClientDate] = useState("");

  useEffect(() => { setClientDate(todayString()); }, []);

  useEffect(() => {
    if (!isOpen) return;
    if (event) {
      const { id: _id, createdAt: _c, ...rest } = event;
      setForm(rest);
    } else {
      setForm(makeEmpty(prefilledDate ?? clientDate));
    }
    setErrors({});
  }, [isOpen, event, prefilledDate, clientDate]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  function set<K extends keyof AgendaEventFormData>(key: K, val: AgendaEventFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function handlePropertySelect(propertyId: string) {
    if (!propertyId) { set("propertyId", null); set("propertyTitle", null); return; }
    const prop = properties.find((p) => p.id === propertyId);
    if (prop) { set("propertyId", prop.id); set("propertyTitle", prop.title); }
  }

  function validate() {
    const e: Partial<Record<keyof AgendaEventFormData, string>> = {};
    if (!form.title.trim()) e.title = "El título es requerido";
    if (!form.date)         e.date  = "La fecha es requerida";
    if (!form.time)         e.time  = "La hora es requerida";
    if (!form.clientName.trim() && form.type !== "recordatorio" && form.type !== "otro") {
      e.clientName = "El cliente es requerido";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 150));
    if (event) { updateEvent(event.id, form); }
    else       { addEvent(form); }
    setSaving(false);
    onClose();
  }

  const suggestedTitle = form.type && form.clientName
    ? `${EVENT_TYPE_LABELS[form.type]} — ${form.clientName}`
    : form.type ? EVENT_TYPE_LABELS[form.type] : "";
  const needsClient = form.type !== "recordatorio" && form.type !== "otro";

  const focusHandlers = {
    onFocus: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      e.currentTarget.style.borderColor = "var(--gold)";
      e.currentTarget.style.boxShadow   = "0 0 0 3px var(--gold-soft)";
    },
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      e.currentTarget.style.borderColor = "var(--border)";
      e.currentTarget.style.boxShadow   = "none";
    },
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40"
            style={{
              backgroundColor: "rgba(0,0,0,0.55)",
              backdropFilter: "blur(4px)",
              WebkitBackdropFilter: "blur(4px)",
            }}
            onClick={onClose}
          />

          <motion.div
            key="panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 280 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-[520px] flex-col"
            style={{
              backgroundColor: "var(--surface-2)",
              borderLeft: "1px solid var(--border)",
              boxShadow: "var(--shadow-lg)",
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-6 py-4"
              style={{ borderBottom: "1px solid var(--border)" }}
            >
              <div>
                <h2 className="text-[15px] font-semibold"
                  style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}>
                  {event ? "Editar evento" : "Nuevo evento"}
                </h2>
                <p className="mt-0.5 text-[12px]" style={{ color: "var(--text-3)" }}>
                  {event ? event.title : "Completá la información del nuevo evento"}
                </p>
              </div>
              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg"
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

            <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5 scrollbar-hide">
                {/* Tipo de evento */}
                <div>
                  <SectionTitle>Tipo de evento</SectionTitle>
                  <div className="grid grid-cols-3 gap-2">
                    {TYPES.map((t) => {
                      const cfg    = EVENT_TYPE_CONFIG[t];
                      const Icon   = cfg.icon;
                      const active = form.type === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => set("type", t)}
                          className="flex flex-col items-center gap-1.5 rounded-xl py-3 transition-all duration-150"
                          style={{
                            backgroundColor: active ? cfg.iconBg : "var(--surface-3)",
                            border: active
                              ? `1.5px solid ${cfg.iconColor}`
                              : "1.5px solid var(--border)",
                            color: active ? cfg.iconColor : "var(--text-3)",
                          }}
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.75} />
                          <span className="text-[11px] font-semibold">{EVENT_TYPE_LABELS[t]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-subtle)" }} />

                {/* Datos del evento */}
                <div>
                  <SectionTitle>Datos del evento</SectionTitle>
                  <div className="space-y-3">
                    <div>
                      <FieldLabel required>Título</FieldLabel>
                      <input
                        type="text"
                        value={form.title}
                        onChange={(e) => set("title", e.target.value)}
                        placeholder={suggestedTitle || "Ej. Visita — Thames 874"}
                        style={errors.title ? inputErrorStyle : inputStyle}
                        {...focusHandlers}
                      />
                      <FieldError msg={errors.title} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <FieldLabel required>Fecha</FieldLabel>
                        <input
                          type="date"
                          value={form.date}
                          onChange={(e) => set("date", e.target.value)}
                          style={{ ...errors.date ? inputErrorStyle : inputStyle, cursor: "pointer" }}
                          {...focusHandlers}
                        />
                        <FieldError msg={errors.date} />
                      </div>
                      <div>
                        <FieldLabel required>Hora</FieldLabel>
                        <input
                          type="time"
                          value={form.time}
                          onChange={(e) => set("time", e.target.value)}
                          style={{ ...inputStyle, cursor: "pointer" }}
                          {...focusHandlers}
                        />
                      </div>
                    </div>
                    <div>
                      <FieldLabel>Duración</FieldLabel>
                      <select
                        value={form.duration}
                        onChange={(e) => set("duration", Number(e.target.value))}
                        style={{ ...inputStyle, cursor: "pointer" }}
                        {...focusHandlers}
                      >
                        {DURATIONS.map((d) => (
                          <option key={d.value} value={d.value}>{d.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-subtle)" }} />

                {/* Cliente */}
                <div>
                  <SectionTitle>Cliente</SectionTitle>
                  <div className="space-y-3">
                    <div>
                      <FieldLabel required={needsClient}>Nombre</FieldLabel>
                      <input
                        type="text"
                        value={form.clientName}
                        onChange={(e) => set("clientName", e.target.value)}
                        placeholder="Ej. Gabriel Torres"
                        style={errors.clientName ? inputErrorStyle : inputStyle}
                        {...focusHandlers}
                      />
                      <FieldError msg={errors.clientName} />
                    </div>
                    <div>
                      <FieldLabel>Teléfono</FieldLabel>
                      <input
                        type="tel"
                        value={form.clientPhone}
                        onChange={(e) => set("clientPhone", e.target.value)}
                        placeholder="11 1234-5678"
                        style={inputStyle}
                        {...focusHandlers}
                      />
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-subtle)" }} />

                {/* Propiedad */}
                <div>
                  <SectionTitle>Propiedad (opcional)</SectionTitle>
                  <select
                    value={form.propertyId ?? ""}
                    onChange={(e) => handlePropertySelect(e.target.value)}
                    style={{ ...inputStyle, cursor: "pointer" }}
                    {...focusHandlers}
                  >
                    <option value="">Sin propiedad</option>
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>{p.title} — {p.zone}</option>
                    ))}
                  </select>
                </div>

                <div style={{ borderTop: "1px solid var(--border-subtle)" }} />

                {/* Estado */}
                <div>
                  <SectionTitle>Estado</SectionTitle>
                  <div className="grid grid-cols-2 gap-2">
                    {STATUSES.map((s) => {
                      const active = form.status === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => set("status", s)}
                          className="rounded-lg py-2 text-[12px] font-semibold transition-all duration-150"
                          style={{
                            backgroundColor: active ? "var(--gold-soft)" : "var(--surface-3)",
                            border: active
                              ? "1.5px solid var(--gold-line)"
                              : "1.5px solid var(--border)",
                            color: active ? "var(--gold)" : "var(--text-3)",
                          }}
                        >
                          {EVENT_STATUS_LABELS[s]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-subtle)" }} />

                {/* Descripción y notas */}
                <div className="pb-4">
                  <SectionTitle>Descripción y observaciones</SectionTitle>
                  <div className="space-y-3">
                    <div>
                      <FieldLabel>Descripción</FieldLabel>
                      <textarea
                        value={form.description}
                        onChange={(e) => set("description", e.target.value)}
                        placeholder="Descripción del evento..."
                        rows={3}
                        style={{ ...inputStyle, resize: "none", lineHeight: "1.5" }}
                        {...focusHandlers}
                      />
                    </div>
                    <div>
                      <FieldLabel>Observaciones</FieldLabel>
                      <textarea
                        value={form.notes}
                        onChange={(e) => set("notes", e.target.value)}
                        placeholder="Notas internas, recordatorios..."
                        rows={2}
                        style={{ ...inputStyle, resize: "none", lineHeight: "1.5" }}
                        {...focusHandlers}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div
                className="flex items-center justify-end gap-2 px-6 py-4"
                style={{ borderTop: "1px solid var(--border)" }}
              >
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg px-4 py-2 text-[13px] font-medium"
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
                  type="submit"
                  disabled={saving}
                  className="rounded-lg px-4 py-2 text-[13px] font-semibold disabled:opacity-60"
                  style={{
                    background: "linear-gradient(135deg, var(--gold-hover), var(--gold-active))",
                    color: "var(--on-gold)",
                    boxShadow: "var(--glow-gold)",
                    transition: "opacity 120ms ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!saving) (e.currentTarget as HTMLElement).style.opacity = "0.88";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.opacity = "1";
                  }}
                >
                  {saving ? "Guardando..." : event ? "Guardar cambios" : "Crear evento"}
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
