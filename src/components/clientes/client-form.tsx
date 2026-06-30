"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useClients } from "@/contexts/clients-context";
import { STATUS_LABELS } from "./status-badge";
import type { Client, ClientFormData, ClientStatus } from "@/types/client";

const STATUSES: ClientStatus[] = [
  "nuevo",
  "contactado",
  "visita_programada",
  "oferta_enviada",
  "negociacion",
  "cerrado",
  "perdido",
];

const EMPTY: ClientFormData = {
  name: "",
  phone: "",
  email: "",
  lookingFor: "",
  zone: "",
  budget: "",
  status: "nuevo",
  nextFollowup: null,
  notes: "",
};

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

const focusHandlers = {
  onFocus: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    e.currentTarget.style.borderColor = "var(--gold)";
    e.currentTarget.style.boxShadow = "0 0 0 3px var(--gold-soft)";
  },
  onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    e.currentTarget.style.borderColor = "var(--border)";
    e.currentTarget.style.boxShadow = "none";
  },
};

function SectionTitle({ children }: { children: string }) {
  return (
    <p
      className="mb-3 text-[10px] font-semibold uppercase tracking-[0.06em]"
      style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}
    >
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

interface ClientFormProps {
  isOpen: boolean;
  client: Client | null;
  onClose: () => void;
}

export function ClientForm({ isOpen, client, onClose }: ClientFormProps) {
  const { addClient, updateClient } = useClients();
  const [form, setForm] = useState<ClientFormData>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof ClientFormData, string>>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (client) {
      setForm({
        name: client.name,
        phone: client.phone,
        email: client.email,
        lookingFor: client.lookingFor,
        zone: client.zone,
        budget: client.budget,
        status: client.status,
        nextFollowup: client.nextFollowup,
        notes: client.notes,
      });
    } else {
      setForm(EMPTY);
    }
    setErrors({});
  }, [isOpen, client]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  function set<K extends keyof ClientFormData>(key: K, value: ClientFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate() {
    const e: Partial<Record<keyof ClientFormData, string>> = {};
    if (!form.name.trim()) e.name = "El nombre es requerido";
    if (!form.phone.trim()) e.phone = "El teléfono es requerido";
    if (!form.lookingFor.trim()) e.lookingFor = "Indicá qué busca";
    if (!form.zone.trim()) e.zone = "La zona es requerida";
    if (!form.budget.trim()) e.budget = "El presupuesto es requerido";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 200));
    if (client) updateClient(client.id, form);
    else addClient(form);
    setSaving(false);
    onClose();
  }

  const dateValue = form.nextFollowup ? form.nextFollowup.split("T")[0] : "";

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
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
              <div>
                <h2 className="text-[15px] font-semibold" style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}>
                  {client ? "Editar cliente" : "Nuevo cliente"}
                </h2>
                <p className="mt-0.5 text-[12px]" style={{ color: "var(--text-3)" }}>
                  {client ? client.name : "Completá la información del nuevo cliente"}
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
                {/* Datos personales */}
                <div>
                  <SectionTitle>Datos personales</SectionTitle>
                  <div className="space-y-3">
                    <div>
                      <FieldLabel required>Nombre completo</FieldLabel>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => set("name", e.target.value)}
                        placeholder="Ej. Martina Suárez"
                        style={errors.name ? inputErrorStyle : inputStyle}
                        {...focusHandlers}
                      />
                      {errors.name && <p className="mt-1 text-[11px]" style={{ color: "var(--danger)" }}>{errors.name}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <FieldLabel required>Teléfono</FieldLabel>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => set("phone", e.target.value)}
                          placeholder="1154321098"
                          style={errors.phone ? inputErrorStyle : inputStyle}
                          {...focusHandlers}
                        />
                        {errors.phone && <p className="mt-1 text-[11px]" style={{ color: "var(--danger)" }}>{errors.phone}</p>}
                      </div>
                      <div>
                        <FieldLabel>Email</FieldLabel>
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => set("email", e.target.value)}
                          placeholder="correo@mail.com"
                          style={inputStyle}
                          {...focusHandlers}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-subtle)" }} />

                {/* Qué busca */}
                <div>
                  <SectionTitle>Qué busca</SectionTitle>
                  <div className="space-y-3">
                    <div>
                      <FieldLabel required>Descripción</FieldLabel>
                      <input
                        type="text"
                        value={form.lookingFor}
                        onChange={(e) => set("lookingFor", e.target.value)}
                        placeholder="Ej. Departamento 2 ambientes con cochera"
                        style={errors.lookingFor ? inputErrorStyle : inputStyle}
                        {...focusHandlers}
                      />
                      {errors.lookingFor && <p className="mt-1 text-[11px]" style={{ color: "var(--danger)" }}>{errors.lookingFor}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <FieldLabel required>Zona</FieldLabel>
                        <input
                          type="text"
                          value={form.zone}
                          onChange={(e) => set("zone", e.target.value)}
                          placeholder="Ej. Palermo"
                          style={errors.zone ? inputErrorStyle : inputStyle}
                          {...focusHandlers}
                        />
                        {errors.zone && <p className="mt-1 text-[11px]" style={{ color: "var(--danger)" }}>{errors.zone}</p>}
                      </div>
                      <div>
                        <FieldLabel required>Presupuesto</FieldLabel>
                        <input
                          type="text"
                          value={form.budget}
                          onChange={(e) => set("budget", e.target.value)}
                          placeholder="Ej. USD 90.000"
                          style={errors.budget ? inputErrorStyle : inputStyle}
                          {...focusHandlers}
                        />
                        {errors.budget && <p className="mt-1 text-[11px]" style={{ color: "var(--danger)" }}>{errors.budget}</p>}
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-subtle)" }} />

                {/* Estado y seguimiento */}
                <div>
                  <SectionTitle>Estado y seguimiento</SectionTitle>
                  <div className="space-y-3">
                    <div>
                      <FieldLabel>Estado</FieldLabel>
                      <select
                        value={form.status}
                        onChange={(e) => set("status", e.target.value as ClientStatus)}
                        style={{ ...inputStyle, cursor: "pointer" }}
                        {...focusHandlers}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <FieldLabel>Próximo seguimiento</FieldLabel>
                      <input
                        type="date"
                        value={dateValue}
                        onChange={(e) => set("nextFollowup", e.target.value ? e.target.value + "T00:00:00.000Z" : null)}
                        style={{ ...inputStyle, cursor: "pointer" }}
                        {...focusHandlers}
                      />
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-subtle)" }} />

                {/* Notas */}
                <div className="pb-4">
                  <SectionTitle>Notas</SectionTitle>
                  <textarea
                    value={form.notes}
                    onChange={(e) => set("notes", e.target.value)}
                    placeholder="Preferencias, condiciones especiales, observaciones..."
                    rows={3}
                    style={{ ...inputStyle, resize: "none", lineHeight: "1.5" }}
                    {...focusHandlers}
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-2 px-6 py-4" style={{ borderTop: "1px solid var(--border)" }}>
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
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-4)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-3)"; }}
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
                  onMouseEnter={(e) => { if (!saving) (e.currentTarget as HTMLElement).style.opacity = "0.88"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = "1"; }}
                >
                  {saving ? "Guardando..." : client ? "Guardar cambios" : "Crear cliente"}
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
