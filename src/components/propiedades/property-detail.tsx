"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  MapPin,
  Layers,
  BedDouble,
  Bath,
  Maximize2,
  Calendar,
  Edit2,
  Trash2,
} from "lucide-react";
import { useProperties } from "@/contexts/properties-context";
import {
  PropertyTypeBadge,
  PropertyStatusBadge,
  PropertyOperationBadge,
  formatPrice,
} from "./property-badges";
import { ImageGallery } from "./image-gallery";
import { PropertyForm } from "./property-form";
import { PropertyDeleteDialog } from "./property-delete-dialog";

const cardStyle: React.CSSProperties = {
  backgroundColor: "var(--surface-2)",
  border: "1px solid var(--border)",
  boxShadow: "var(--hairline-top), var(--shadow-sm)",
};

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number | null;
}) {
  const Icon = icon;
  if (value === null || value === undefined) return null;
  return (
    <div
      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5"
      style={{ backgroundColor: "var(--surface-3)", border: "1px solid var(--border-subtle)" }}
    >
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
        style={{ backgroundColor: "var(--surface-2)", border: "1px solid var(--border)" }}
      >
        <Icon className="h-3.5 w-3.5" strokeWidth={1.75} style={{ color: "var(--text-3)" }} />
      </div>
      <div>
        <p
          className="text-[10px] font-semibold uppercase tracking-[0.06em]"
          style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}
        >
          {label}
        </p>
        <p className="text-[14px] font-semibold mono-data" style={{ color: "var(--text-1)" }}>
          {value}
        </p>
      </div>
    </div>
  );
}

interface PropertyDetailProps {
  id: string;
}

export function PropertyDetail({ id }: PropertyDetailProps) {
  const router = useRouter();
  const { getProperty, deleteProperty } = useProperties();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const property = getProperty(id);

  if (!property) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-[13px] font-medium" style={{ color: "var(--text-2)" }}>
          Propiedad no encontrada
        </p>
        <button
          onClick={() => router.push("/propiedades")}
          className="mt-3 text-[12px] font-medium"
          style={{ color: "var(--gold)" }}
        >
          Volver a Propiedades
        </button>
      </div>
    );
  }

  const formattedDate = new Date(property.createdAt).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const stats: Array<{ icon: React.ElementType; label: string; value: string | number | null }> = [
    { icon: Layers, label: "Ambientes", value: property.rooms },
    { icon: BedDouble, label: "Dormitorios", value: property.bedrooms },
    { icon: Bath, label: "Baños", value: property.bathrooms },
    { icon: Maximize2, label: "Superficie", value: property.sqm ? `${property.sqm} m²` : null },
  ];
  const visibleStats = stats.filter((s) => s.value !== null);

  const ghostBtn: React.CSSProperties = {
    backgroundColor: "var(--surface-2)",
    border: "1px solid var(--border)",
    color: "var(--text-2)",
    transition: "background-color 120ms ease",
  };

  return (
    <div className="mx-auto max-w-7xl">
      {/* Back + actions */}
      <div className="mb-5 flex items-center justify-between">
        <button
          onClick={() => router.push("/propiedades")}
          className="flex items-center gap-1.5 text-[12px] font-medium"
          style={{ color: "var(--text-3)", transition: "color 120ms ease" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-1)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-3)"; }}
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Propiedades
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDeleteOpen(true)}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium"
            style={{ backgroundColor: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--danger)", transition: "background-color 120ms ease" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--danger-soft)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-2)"; }}
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            Eliminar
          </button>
          <button
            onClick={() => setEditOpen(true)}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium"
            style={ghostBtn}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-3)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-2)"; }}
          >
            <Edit2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            Editar
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        {/* Left: gallery + description */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="space-y-5"
        >
          <div className="overflow-hidden rounded-2xl p-4" style={cardStyle}>
            <ImageGallery images={property.images} title={property.title} />
          </div>

          {property.description && (
            <div className="rounded-2xl p-6" style={cardStyle}>
              <h2 className="mb-2 text-[14px] font-semibold" style={{ color: "var(--text-1)" }}>
                Descripción
              </h2>
              <p className="text-[13px] leading-relaxed" style={{ color: "var(--text-2)" }}>
                {property.description}
              </p>
            </div>
          )}

          {visibleStats.length > 0 && (
            <div className="rounded-2xl p-6" style={cardStyle}>
              <h2 className="mb-3 text-[14px] font-semibold" style={{ color: "var(--text-1)" }}>
                Características
              </h2>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {visibleStats.map((s) => (
                  <Stat key={s.label} icon={s.icon} label={s.label} value={s.value} />
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Right: key info */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08, ease: "easeOut" }}
          className="space-y-5"
        >
          <div className="rounded-2xl p-6" style={cardStyle}>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <PropertyTypeBadge type={property.type} />
              <PropertyOperationBadge operation={property.operation} />
              <PropertyStatusBadge status={property.status} />
            </div>

            <h1 className="text-[17px] font-semibold leading-snug" style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}>
              {property.title}
            </h1>

            <div className="mt-4 flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.75} style={{ color: "var(--text-3)" }} />
              <div className="text-[12.5px]">
                <p style={{ color: "var(--text-3)" }}>{property.address}</p>
                <p className="font-medium" style={{ color: "var(--text-2)" }}>{property.zone}</p>
              </div>
            </div>

            <div
              className="mt-4 rounded-xl px-4 py-3"
              style={{ backgroundColor: "var(--gold-soft)", border: "1px solid var(--gold-line)" }}
            >
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.06em]"
                style={{ color: "var(--gold)", fontFamily: "var(--font-mono)" }}
              >
                {property.operation === "alquiler" ? "Alquiler mensual" : "Precio de venta"}
              </p>
              <p className="mt-0.5 text-[24px] font-bold mono-data" style={{ color: "var(--text-1)", letterSpacing: "-0.02em" }}>
                {formatPrice(property.price, property.currency, property.operation)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl p-6" style={cardStyle}>
            <h2 className="mb-3 text-[14px] font-semibold" style={{ color: "var(--text-1)" }}>
              Responsable
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-bold"
                  style={{
                    background: "linear-gradient(135deg, var(--gold-hover), var(--gold-active))",
                    color: "var(--on-gold)",
                    boxShadow: "0 0 0 1.5px var(--gold-line)",
                  }}
                >
                  {property.advisor.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
                </div>
                <div>
                  <p className="text-[12.5px] font-semibold" style={{ color: "var(--text-1)" }}>{property.advisor}</p>
                  <p className="text-[11px]" style={{ color: "var(--text-3)" }}>Asesor responsable</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[12px]" style={{ color: "var(--text-3)" }}>
                <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} style={{ color: "var(--text-3)" }} />
                <span>Cargada el {formattedDate}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setEditOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[13px] font-semibold"
            style={{
              background: "linear-gradient(135deg, var(--gold-hover), var(--gold-active))",
              color: "var(--on-gold)",
              boxShadow: "var(--glow-gold)",
              transition: "opacity 120ms ease",
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = "0.9"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = "1"; }}
          >
            <Edit2 className="h-4 w-4" strokeWidth={2} />
            Editar propiedad
          </button>
        </motion.div>
      </div>

      <PropertyForm isOpen={editOpen} property={property} onClose={() => setEditOpen(false)} />

      <PropertyDeleteDialog
        property={deleteOpen ? property : null}
        onConfirm={() => {
          deleteProperty(property.id);
          router.push("/propiedades");
        }}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
