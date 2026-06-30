"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Search, X, MoreHorizontal, Eye, Edit2, Trash2, Building2,
  Bed, Bath, Ruler, MapPin, ImageIcon,
} from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useProperties } from "@/contexts/properties-context";
import {
  PropertyTypeBadge,
  PropertyStatusBadge,
  PropertyOperationBadge,
  formatPrice,
} from "./property-badges";
import type { Property, PropertyStatus } from "@/types/property";

type FilterKey = PropertyStatus | "todos";

const STATUS_FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: "todos",      label: "Todas"       },
  { key: "disponible", label: "Disponibles" },
  { key: "reservada",  label: "Reservadas"  },
  { key: "vendida",    label: "Vendidas"    },
  { key: "alquilada",  label: "Alquiladas"  },
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-AR", { day: "numeric", month: "short", year: "numeric" });
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  borderRadius: 8,
  border: "1.5px solid var(--border)",
  backgroundColor: "var(--surface-3)",
  padding: "10px 12px 10px 36px",
  fontSize: 13,
  color: "var(--text-1)",
  outline: "none",
  transition: "border-color 150ms ease, box-shadow 150ms ease",
};

function CardMenu({ onView, onEdit, onDelete }: { onView: () => void; onEdit: () => void; onDelete: () => void }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          onClick={(e) => e.stopPropagation()}
          className="flex h-8 w-8 items-center justify-center rounded-lg"
          style={{
            backgroundColor: "rgba(10,10,11,0.55)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            color: "#FFFFFF",
            border: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <MoreHorizontal className="h-4 w-4" strokeWidth={2} />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          sideOffset={4}
          align="end"
          className="z-50 min-w-[148px] overflow-hidden rounded-xl p-1"
          style={{ backgroundColor: "var(--surface-2)", boxShadow: "var(--shadow-md)", border: "1px solid var(--border)" }}
        >
          {[
            { icon: Eye, label: "Ver detalle", action: onView, danger: false },
            { icon: Edit2, label: "Editar", action: onEdit, danger: false },
            { icon: Trash2, label: "Eliminar", action: onDelete, danger: true },
          ].map(({ icon: Icon, label, action, danger }) => (
            <DropdownMenu.Item
              key={label}
              onSelect={action}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-[12.5px] font-medium outline-none"
              style={{ color: danger ? "var(--danger)" : "var(--text-2)", transition: "background-color 120ms ease, color 120ms ease" }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLElement;
                el.style.backgroundColor = danger ? "var(--danger-soft)" : "var(--surface-3)";
                if (!danger) el.style.color = "var(--text-1)";
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLElement;
                el.style.backgroundColor = "transparent";
                el.style.color = danger ? "var(--danger)" : "var(--text-2)";
              }}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              {label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function Spec({ icon: Icon, value }: { icon: React.ElementType; value: string }) {
  return (
    <span className="flex items-center gap-1.5 text-[12px]" style={{ color: "var(--text-2)" }}>
      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} style={{ color: "var(--text-3)" }} />
      <span className="mono-data">{value}</span>
    </span>
  );
}

function PropertyCard({
  prop, index, onEdit, onDelete, onOpen,
}: {
  prop: Property;
  index: number;
  onEdit: (p: Property) => void;
  onDelete: (p: Property) => void;
  onOpen: (p: Property) => void;
}) {
  const isInactive = prop.status === "vendida" || prop.status === "alquilada";
  const cover = prop.images[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.3), ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -4 }}
      onClick={() => onOpen(prop)}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl"
      style={{
        backgroundColor: "var(--surface-2)",
        border: "1px solid var(--border)",
        boxShadow: "var(--hairline-top), var(--shadow-sm)",
        transition: "border-color 200ms ease, box-shadow 200ms ease",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.borderColor = "var(--border-strong)";
        el.style.boxShadow = "var(--hairline-top), var(--shadow-md)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.borderColor = "var(--border)";
        el.style.boxShadow = "var(--hairline-top), var(--shadow-sm)";
      }}
    >
      {/* Cover image */}
      <div className="relative aspect-[16/10] overflow-hidden" style={{ backgroundColor: "var(--surface-3)" }}>
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt={prop.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
            style={{ opacity: isInactive ? 0.6 : 1 }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <ImageIcon className="h-7 w-7" strokeWidth={1.5} style={{ color: "var(--text-4)" }} />
          </div>
        )}

        {/* gradient for legibility */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
          style={{ background: "linear-gradient(to top, rgba(10,10,11,0.55), transparent)" }}
        />

        {/* Status badge top-left */}
        <div
          className="absolute left-3 top-3 rounded-md px-1.5 py-0.5"
          style={{ backgroundColor: "rgba(10,10,11,0.5)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
        >
          <PropertyStatusBadge status={prop.status} />
        </div>

        {/* Operation badge + menu top-right */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <div
            className="rounded-md px-1.5 py-0.5"
            style={{ backgroundColor: "rgba(10,10,11,0.5)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
          >
            <PropertyOperationBadge operation={prop.operation} />
          </div>
          <div onClick={(e) => e.stopPropagation()} className="opacity-0 transition-opacity duration-150 group-hover:opacity-100">
            <CardMenu onView={() => onOpen(prop)} onEdit={() => onEdit(prop)} onDelete={() => onDelete(prop)} />
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        {/* Price */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[19px] font-bold mono-data" style={{ color: "var(--text-1)", letterSpacing: "-0.02em" }}>
            {formatPrice(prop.price, prop.currency, prop.operation)}
          </span>
          <PropertyTypeBadge type={prop.type} />
        </div>

        {/* Title */}
        <p className="mt-2 truncate text-[14px] font-semibold" style={{ color: "var(--text-1)" }}>
          {prop.title}
        </p>

        {/* Location */}
        <div className="mt-1 flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} style={{ color: "var(--text-3)" }} />
          <p className="truncate text-[12px]" style={{ color: "var(--text-3)" }}>
            {prop.zone} · {prop.address}
          </p>
        </div>

        {/* Specs */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {prop.bedrooms != null && <Spec icon={Bed} value={`${prop.bedrooms} dorm`} />}
          {prop.bathrooms != null && <Spec icon={Bath} value={`${prop.bathrooms} baño${prop.bathrooms !== 1 ? "s" : ""}`} />}
          {prop.sqm != null && <Spec icon={Ruler} value={`${prop.sqm} m²`} />}
        </div>

        {/* Footer */}
        <div
          className="mt-4 flex items-center justify-between pt-3"
          style={{ borderTop: "1px solid var(--border-subtle)" }}
        >
          <span className="truncate text-[11.5px]" style={{ color: "var(--text-3)" }}>
            {prop.advisor}
          </span>
          <span className="shrink-0 text-[11px] mono-data" style={{ color: "var(--text-4)" }}>
            {formatDate(prop.createdAt)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

interface PropertiesTableProps {
  onNew: () => void;
  onEdit: (p: Property) => void;
  onDelete: (p: Property) => void;
}

export function PropertiesTable({ onNew, onEdit, onDelete }: PropertiesTableProps) {
  const router = useRouter();
  const { properties } = useProperties();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterKey>("todos");
  const [opFilter, setOpFilter] = useState<"todas" | "venta" | "alquiler">("todas");

  const filtered = useMemo(() => {
    let r = [...properties];
    if (filter !== "todos") r = r.filter((p) => p.status === filter);
    if (opFilter !== "todas") r = r.filter((p) => p.operation === opFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      r = r.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.zone.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q) ||
          p.advisor.toLowerCase().includes(q)
      );
    }
    return r.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [properties, filter, opFilter, search]);

  const countFor = (key: FilterKey) =>
    key === "todos" ? properties.length : properties.filter((p) => p.status === key).length;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold" style={{ color: "var(--text-1)", letterSpacing: "-0.02em" }}>
            Propiedades
          </h1>
          <p className="mt-0.5 text-[13px]" style={{ color: "var(--text-3)" }}>
            <span className="mono-data">{properties.length}</span> propiedades en inventario
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onNew}
          className="flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-semibold"
          style={{
            background: "linear-gradient(135deg, var(--gold-hover), var(--gold-active))",
            color: "var(--on-gold)",
            boxShadow: "var(--glow-gold)",
          }}
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          Nueva propiedad
        </motion.button>
      </div>

      {/* Search + operation toggle */}
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-[240px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
            strokeWidth={1.75}
            style={{ color: "var(--text-3)" }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por título, zona, dirección o asesor..."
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
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: "var(--text-3)" }}
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          )}
        </div>

        <div className="flex rounded-lg p-1 gap-0.5" style={{ backgroundColor: "var(--surface-3)", border: "1px solid var(--border)" }}>
          {(["todas", "venta", "alquiler"] as const).map((op) => {
            const active = opFilter === op;
            return (
              <button
                key={op}
                onClick={() => setOpFilter(op)}
                className="rounded-md px-3 py-1.5 text-[12px] font-medium capitalize"
                style={{
                  backgroundColor: active ? "var(--surface-1)" : "transparent",
                  color: active ? "var(--text-1)" : "var(--text-3)",
                  boxShadow: active ? "var(--shadow-sm)" : "none",
                  transition: "all 150ms ease",
                }}
              >
                {op === "todas" ? "Todas" : op.charAt(0).toUpperCase() + op.slice(1)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
        {STATUS_FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium whitespace-nowrap"
              style={{
                backgroundColor: active ? "var(--gold-soft)" : "var(--surface-3)",
                border: active ? "1px solid var(--gold-line)" : "1px solid var(--border)",
                color: active ? "var(--gold)" : "var(--text-2)",
                transition: "all 150ms ease",
              }}
            >
              {f.label}
              <span
                className="rounded px-1 py-px text-[10px] font-bold mono-data"
                style={{
                  backgroundColor: active ? "var(--gold-line)" : "var(--surface-4)",
                  color: active ? "var(--gold)" : "var(--text-3)",
                }}
              >
                {countFor(f.key)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Gallery */}
      <AnimatePresence mode="wait">
        {filtered.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center rounded-2xl py-20 text-center"
            style={{
              backgroundColor: "var(--surface-2)",
              border: "1px solid var(--border)",
              boxShadow: "var(--hairline-top), var(--shadow-sm)",
            }}
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: "var(--surface-3)" }}>
              <Building2 className="h-5 w-5" strokeWidth={1.5} style={{ color: "var(--text-4)" }} />
            </div>
            <p className="text-[13px] font-medium" style={{ color: "var(--text-2)" }}>
              {search ? "Sin resultados" : "No hay propiedades en esta categoría"}
            </p>
            <p className="mt-1 text-[12px]" style={{ color: "var(--text-3)" }}>
              {search ? `Ninguna coincide con "${search}"` : "Agregá una nueva propiedad para empezar"}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {filtered.map((prop, i) => (
              <PropertyCard
                key={prop.id}
                prop={prop}
                index={i}
                onEdit={onEdit}
                onDelete={onDelete}
                onOpen={(p) => router.push(`/propiedades/${p.id}`)}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {filtered.length > 0 && (
        <p className="text-center text-[11px] mono-data" style={{ color: "var(--text-4)" }}>
          {filtered.length} de {properties.length} propiedades
        </p>
      )}
    </div>
  );
}
