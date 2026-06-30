"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useProperties } from "@/contexts/properties-context";
import { TYPE_LABELS, STATUS_LABELS, OPERATION_LABELS } from "./property-badges";
import { ImageUploader } from "./image-uploader";
import type {
  Property,
  PropertyFormData,
  PropertyType,
  PropertyOperation,
  PropertyStatus,
  PropertyCurrency,
} from "@/types/property";

const TYPES:    PropertyType[]   = ["casa", "departamento", "local", "terreno", "oficina"];
const STATUSES: PropertyStatus[] = ["disponible", "reservada", "vendida", "alquilada"];

const EMPTY: PropertyFormData = {
  title: "", type: "departamento", operation: "venta",
  price: "", currency: "USD", address: "", zone: "",
  rooms: null, bedrooms: null, bathrooms: null, sqm: null,
  status: "disponible", description: "", images: [], advisor: "",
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

const inputErrorStyle: React.CSSProperties = {
  ...inputStyle,
  borderColor: "var(--danger)",
};

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label
      className="mb-1.5 block text-[12px] font-medium"
      style={{ color: "var(--text-2)" }}
    >
      {children}
      {required && (
        <span className="ml-0.5" style={{ color: "var(--danger)" }}>*</span>
      )}
    </label>
  );
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="mt-1 text-[11px]" style={{ color: "var(--danger)" }}>{msg}</p>;
}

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

function ToggleGroup<T extends string>({
  options,
  value,
  onChange,
  labels,
}: {
  options: T[];
  value: T;
  onChange: (v: T) => void;
  labels: Record<T, string>;
}) {
  return (
    <div
      className="flex rounded-lg p-1 gap-1"
      style={{ backgroundColor: "var(--surface-4)", border: "1px solid var(--border)" }}
    >
      {options.map((opt) => {
        const active = value === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className="flex-1 rounded-md py-1.5 text-[12px] font-medium transition-all duration-150"
            style={{
              backgroundColor: active ? "var(--surface-2)" : "transparent",
              color: active ? "var(--text-1)" : "var(--text-3)",
              boxShadow: active ? "var(--shadow-sm)" : "none",
            }}
          >
            {labels[opt]}
          </button>
        );
      })}
    </div>
  );
}

function NumberInput({
  value,
  onChange,
  placeholder,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  placeholder: string;
}) {
  return (
    <input
      type="number"
      min={0}
      value={value ?? ""}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
      style={inputStyle}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = "var(--gold)";
        e.currentTarget.style.boxShadow = "0 0 0 3px var(--gold-soft)";
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.boxShadow = "none";
      }}
    />
  );
}

interface PropertyFormProps {
  isOpen:   boolean;
  property: Property | null;
  onClose:  () => void;
}

export function PropertyForm({ isOpen, property, onClose }: PropertyFormProps) {
  const { addProperty, updateProperty } = useProperties();
  const [form,   setForm]   = useState<PropertyFormData>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof PropertyFormData, string>>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (property) {
      const { id: _id, createdAt: _c, ...rest } = property;
      setForm(rest);
    } else {
      setForm(EMPTY);
    }
    setErrors({});
  }, [isOpen, property]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  function set<K extends keyof PropertyFormData>(key: K, val: PropertyFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate() {
    const e: Partial<Record<keyof PropertyFormData, string>> = {};
    if (!form.title.trim())   e.title   = "El título es requerido";
    if (!form.price.trim())   e.price   = "El precio es requerido";
    if (!form.address.trim()) e.address = "La dirección es requerida";
    if (!form.zone.trim())    e.zone    = "La zona es requerida";
    if (!form.advisor.trim()) e.advisor = "El asesor es requerido";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 180));
    if (property) { updateProperty(property.id, form); }
    else          { addProperty(form); }
    setSaving(false);
    onClose();
  }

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
          {/* Overlay */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40"
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.55)",
              backdropFilter: "blur(4px)",
              WebkitBackdropFilter: "blur(4px)",
            }}
            onClick={onClose}
          />

          {/* Drawer panel */}
          <motion.div
            key="panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 280 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-[560px] flex-col"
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
                <h2
                  className="text-[15px] font-semibold"
                  style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}
                >
                  {property ? `Editar propiedad` : "Nueva propiedad"}
                </h2>
                <p className="mt-0.5 text-[12px]" style={{ color: "var(--text-3)" }}>
                  {property
                    ? property.title
                    : "Completá la información para agregar la propiedad"}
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

            {/* Body */}
            <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5 scrollbar-hide">
                {/* Datos principales */}
                <div>
                  <SectionTitle>Datos principales</SectionTitle>
                  <div className="space-y-3">
                    <div>
                      <FieldLabel required>Título</FieldLabel>
                      <input
                        type="text"
                        value={form.title}
                        onChange={(e) => set("title", e.target.value)}
                        placeholder="Ej. PH con terraza — Palermo Hollywood"
                        style={errors.title ? inputErrorStyle : inputStyle}
                        {...focusHandlers}
                      />
                      <FieldError msg={errors.title} />
                    </div>
                    <div>
                      <FieldLabel required>Tipo de propiedad</FieldLabel>
                      <select
                        value={form.type}
                        onChange={(e) => set("type", e.target.value as PropertyType)}
                        style={{ ...inputStyle, cursor: "pointer" }}
                        {...focusHandlers}
                      >
                        {TYPES.map((t) => (
                          <option key={t} value={t}>{TYPE_LABELS[t]}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <FieldLabel required>Operación</FieldLabel>
                      <div className="mt-1.5">
                        <ToggleGroup
                          options={["venta", "alquiler"] as PropertyOperation[]}
                          value={form.operation}
                          onChange={(v) => set("operation", v)}
                          labels={OPERATION_LABELS}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-subtle)" }} />

                {/* Ubicación */}
                <div>
                  <SectionTitle>Ubicación</SectionTitle>
                  <div className="space-y-3">
                    <div>
                      <FieldLabel required>Dirección</FieldLabel>
                      <input
                        type="text"
                        value={form.address}
                        onChange={(e) => set("address", e.target.value)}
                        placeholder="Ej. Thames 874, PH A"
                        style={errors.address ? inputErrorStyle : inputStyle}
                        {...focusHandlers}
                      />
                      <FieldError msg={errors.address} />
                    </div>
                    <div>
                      <FieldLabel required>Barrio / Zona</FieldLabel>
                      <input
                        type="text"
                        value={form.zone}
                        onChange={(e) => set("zone", e.target.value)}
                        placeholder="Ej. Palermo Hollywood"
                        style={errors.zone ? inputErrorStyle : inputStyle}
                        {...focusHandlers}
                      />
                      <FieldError msg={errors.zone} />
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-subtle)" }} />

                {/* Características */}
                <div>
                  <SectionTitle>Características</SectionTitle>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Ambientes",        key: "rooms"     as const },
                      { label: "Dormitorios",       key: "bedrooms"  as const },
                      { label: "Baños",             key: "bathrooms" as const },
                      { label: "Metros cuadrados",  key: "sqm"       as const },
                    ].map(({ label, key }) => (
                      <div key={key}>
                        <FieldLabel>{label}</FieldLabel>
                        <NumberInput
                          value={form[key] as number | null}
                          onChange={(v) => set(key, v)}
                          placeholder="—"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-subtle)" }} />

                {/* Precio */}
                <div>
                  <SectionTitle>Precio</SectionTitle>
                  <div className="space-y-3">
                    <div>
                      <FieldLabel required>Moneda</FieldLabel>
                      <ToggleGroup
                        options={["USD", "ARS"] as PropertyCurrency[]}
                        value={form.currency}
                        onChange={(v) => set("currency", v)}
                        labels={{ USD: "USD", ARS: "Pesos ARS" }}
                      />
                    </div>
                    <div>
                      <FieldLabel required>
                        Precio {form.operation === "alquiler" ? "(por mes)" : ""}
                      </FieldLabel>
                      <input
                        type="text"
                        value={form.price}
                        onChange={(e) => set("price", e.target.value)}
                        placeholder={form.currency === "USD" ? "185.000" : "15.000.000"}
                        style={errors.price ? inputErrorStyle : inputStyle}
                        {...focusHandlers}
                      />
                      <FieldError msg={errors.price} />
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-subtle)" }} />

                {/* Estado y asesor */}
                <div>
                  <SectionTitle>Estado y asesor</SectionTitle>
                  <div className="space-y-3">
                    <div>
                      <FieldLabel required>Estado</FieldLabel>
                      <select
                        value={form.status}
                        onChange={(e) => set("status", e.target.value as PropertyStatus)}
                        style={{ ...inputStyle, cursor: "pointer" }}
                        {...focusHandlers}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <FieldLabel required>Asesor responsable</FieldLabel>
                      <input
                        type="text"
                        value={form.advisor}
                        onChange={(e) => set("advisor", e.target.value)}
                        placeholder="Ej. Andrés García"
                        style={errors.advisor ? inputErrorStyle : inputStyle}
                        {...focusHandlers}
                      />
                      <FieldError msg={errors.advisor} />
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-subtle)" }} />

                {/* Descripción */}
                <div>
                  <SectionTitle>Descripción</SectionTitle>
                  <textarea
                    value={form.description}
                    onChange={(e) => set("description", e.target.value)}
                    placeholder="Características destacadas, condiciones, observaciones..."
                    rows={4}
                    style={{ ...inputStyle, resize: "none", lineHeight: "1.5" }}
                    {...focusHandlers}
                  />
                </div>

                <div style={{ borderTop: "1px solid var(--border-subtle)" }} />

                {/* Imágenes */}
                <div className="pb-4">
                  <SectionTitle>Imágenes</SectionTitle>
                  <ImageUploader
                    images={form.images}
                    onChange={(imgs) => set("images", imgs)}
                  />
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
                  {saving ? "Guardando..." : property ? "Guardar cambios" : "Crear propiedad"}
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
