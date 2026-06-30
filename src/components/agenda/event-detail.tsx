"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Timer,
  User,
  Phone,
  MapPin,
  FileText,
  StickyNote,
  Edit2,
  Trash2,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import { useAgenda } from "@/contexts/agenda-context";
import {
  EventTypeBadge,
  EventStatusBadge,
  EventTypeIcon,
  formatDuration,
} from "./event-badges";
import { EventForm } from "./event-form";
import { EventDeleteDialog } from "./event-delete-dialog";

const MONTH_NAMES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];
const DAY_NAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

function formatEventDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return `${DAY_NAMES[date.getDay()]} ${d} de ${MONTH_NAMES[m - 1]} de ${y}`;
}

const cardStyle: React.CSSProperties = {
  backgroundColor: "var(--surface-2)",
  border: "1px solid var(--border)",
  boxShadow: "var(--hairline-top), var(--shadow-sm)",
};

function InfoRow({
  icon,
  label,
  children,
}: {
  icon: React.ElementType;
  label: string;
  children: React.ReactNode;
}) {
  const Icon = icon;
  return (
    <div className="flex items-start gap-3 py-2.5">
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
        style={{ backgroundColor: "var(--surface-3)", border: "1px solid var(--border-subtle)" }}
      >
        <Icon className="h-3.5 w-3.5" strokeWidth={1.75} style={{ color: "var(--text-3)" }} />
      </div>
      <div className="min-w-0 flex-1">
        <p
          className="text-[10px] font-semibold uppercase tracking-[0.06em]"
          style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}
        >
          {label}
        </p>
        <div className="mt-0.5 text-[13px]" style={{ color: "var(--text-1)" }}>{children}</div>
      </div>
    </div>
  );
}

interface EventDetailProps {
  id: string;
}

export function EventDetail({ id }: EventDetailProps) {
  const router = useRouter();
  const { getEvent, deleteEvent } = useAgenda();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const event = getEvent(id);

  if (!event) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-[13px] font-medium" style={{ color: "var(--text-2)" }}>
          Evento no encontrado
        </p>
        <button
          onClick={() => router.push("/agenda")}
          className="mt-3 text-[12px] font-medium"
          style={{ color: "var(--gold)" }}
        >
          Volver a la Agenda
        </button>
      </div>
    );
  }

  const canCall = !!event.clientPhone;
  const canWhatsApp = !!event.clientPhone;
  const canViewProperty = !!event.propertyId;

  const ghostBtn: React.CSSProperties = {
    backgroundColor: "var(--surface-2)",
    border: "1px solid var(--border)",
    color: "var(--text-2)",
    transition: "background-color 120ms ease",
  };

  return (
    <div className="mx-auto max-w-2xl">
      {/* Back + actions */}
      <div className="mb-5 flex items-center justify-between">
        <button
          onClick={() => router.push("/agenda")}
          className="flex items-center gap-1.5 text-[12px] font-medium"
          style={{ color: "var(--text-3)", transition: "color 120ms ease" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-1)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-3)"; }}
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Agenda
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

      <div className="space-y-5">
        {/* Identity card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="rounded-2xl p-6"
          style={cardStyle}
        >
          <div className="flex items-start gap-4">
            <EventTypeIcon type={event.type} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <EventTypeBadge type={event.type} />
                <EventStatusBadge status={event.status} />
              </div>
              <h1 className="text-[17px] font-semibold leading-snug" style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}>
                {event.title}
              </h1>
            </div>
          </div>

          <div className="mt-4" style={{ borderTop: "1px solid var(--border-subtle)" }}>
            <div className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
              <InfoRow icon={Calendar} label="Fecha"><span className="capitalize">{formatEventDate(event.date)}</span></InfoRow>
              <InfoRow icon={Clock} label="Hora"><span className="mono-data">{event.time}</span> hs</InfoRow>
              <InfoRow icon={Timer} label="Duración">{formatDuration(event.duration)}</InfoRow>
              {event.clientName && <InfoRow icon={User} label="Cliente">{event.clientName}</InfoRow>}
              {event.clientPhone && <InfoRow icon={Phone} label="Teléfono"><span className="mono-data">{event.clientPhone}</span></InfoRow>}
              {event.propertyTitle && <InfoRow icon={MapPin} label="Propiedad">{event.propertyTitle}</InfoRow>}
            </div>
          </div>
        </motion.div>

        {/* Description */}
        {event.description && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.06, ease: "easeOut" }}
            className="rounded-2xl p-6"
            style={cardStyle}
          >
            <div className="mb-3 flex items-center gap-2">
              <FileText className="h-4 w-4" strokeWidth={1.75} style={{ color: "var(--text-3)" }} />
              <h2 className="text-[14px] font-semibold" style={{ color: "var(--text-1)" }}>Descripción</h2>
            </div>
            <p className="text-[13px] leading-relaxed" style={{ color: "var(--text-2)" }}>{event.description}</p>
          </motion.div>
        )}

        {/* Notes */}
        {event.notes && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1, ease: "easeOut" }}
            className="rounded-2xl p-6"
            style={cardStyle}
          >
            <div className="mb-3 flex items-center gap-2">
              <StickyNote className="h-4 w-4" strokeWidth={1.75} style={{ color: "var(--text-3)" }} />
              <h2 className="text-[14px] font-semibold" style={{ color: "var(--text-1)" }}>Observaciones</h2>
            </div>
            <p className="text-[13px] leading-relaxed" style={{ color: "var(--text-2)" }}>{event.notes}</p>
          </motion.div>
        )}

        {/* Quick actions */}
        {(canCall || canWhatsApp || canViewProperty) && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.14, ease: "easeOut" }}
            className="rounded-2xl p-6"
            style={cardStyle}
          >
            <h2 className="mb-3 text-[14px] font-semibold" style={{ color: "var(--text-1)" }}>Acciones rápidas</h2>
            <div className="flex flex-wrap gap-2">
              {canCall && (
                <a
                  href={`tel:${event.clientPhone}`}
                  className="flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-medium"
                  style={ghostBtn}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-3)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-2)"; }}
                >
                  <Phone className="h-4 w-4" strokeWidth={1.75} />
                  Llamar
                </a>
              )}
              {canWhatsApp && (
                <a
                  href={`https://wa.me/549${event.clientPhone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-semibold"
                  style={{ backgroundColor: "#22A45A", color: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.3)" }}
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
                  WhatsApp
                </a>
              )}
              {canViewProperty && (
                <button
                  onClick={() => router.push(`/propiedades/${event.propertyId}`)}
                  className="flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-medium"
                  style={{ backgroundColor: "var(--gold-soft)", border: "1px solid var(--gold-line)", color: "var(--gold)" }}
                >
                  <MapPin className="h-4 w-4" strokeWidth={1.75} />
                  Ver propiedad
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* Edit CTA */}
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
          Editar evento
        </button>
      </div>

      <EventForm isOpen={editOpen} event={event} onClose={() => setEditOpen(false)} />

      <EventDeleteDialog
        event={deleteOpen ? event : null}
        onConfirm={() => {
          deleteEvent(event.id);
          router.push("/agenda");
        }}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
