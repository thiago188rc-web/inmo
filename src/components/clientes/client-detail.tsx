"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  DollarSign,
  Search,
  Calendar,
  FileText,
  Edit2,
  Trash2,
} from "lucide-react";
import { useClients } from "@/contexts/clients-context";
import { StatusBadge } from "./status-badge";
import { UrgencyIndicator, NextFollowupCell } from "./urgency-indicator";
import { WhatsAppButton } from "./whatsapp-button";
import { ContactHistory } from "./contact-history";
import { ClientForm } from "./client-form";
import { DeleteDialog } from "./delete-dialog";

function initials(name: string): string {
  return name.split(" ").slice(0, 2).map((p) => p[0]).join("").toUpperCase();
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string | React.ReactNode;
}) {
  const Icon = icon;
  return (
    <div className="flex items-start gap-3">
      <div
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
        style={{ backgroundColor: "var(--surface-3)", border: "1px solid var(--border-subtle)" }}
      >
        <Icon className="h-3.5 w-3.5" strokeWidth={1.75} style={{ color: "var(--text-3)" }} />
      </div>
      <div className="min-w-0">
        <p
          className="text-[10px] font-semibold uppercase tracking-[0.06em]"
          style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}
        >
          {label}
        </p>
        <div className="mt-0.5 text-[13px]" style={{ color: "var(--text-1)" }}>
          {value || <span style={{ color: "var(--text-4)" }}>—</span>}
        </div>
      </div>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  backgroundColor: "var(--surface-2)",
  border: "1px solid var(--border)",
  boxShadow: "var(--hairline-top), var(--shadow-sm)",
};

interface ClientDetailProps {
  id: string;
}

export function ClientDetail({ id }: ClientDetailProps) {
  const router = useRouter();
  const { getClient, deleteClient } = useClients();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const client = getClient(id);

  if (!client) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-[13px] font-medium" style={{ color: "var(--text-2)" }}>
          Cliente no encontrado
        </p>
        <button
          onClick={() => router.push("/clientes")}
          className="mt-3 text-[12px] font-medium"
          style={{ color: "var(--gold)" }}
        >
          Volver a Clientes
        </button>
      </div>
    );
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });
  }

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
          onClick={() => router.push("/clientes")}
          className="flex items-center gap-1.5 text-[12px] font-medium"
          style={{ color: "var(--text-3)", transition: "color 120ms ease" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-1)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-3)"; }}
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Clientes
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
          <WhatsAppButton phone={client.phone} />
        </div>
      </div>

      {/* Main content */}
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        {/* Left column */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="space-y-5"
        >
          {/* Identity card */}
          <div className="rounded-2xl p-6" style={cardStyle}>
            <div className="mb-5 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-[15px] font-bold"
                  style={{
                    background: "linear-gradient(135deg, var(--gold-hover), var(--gold-active))",
                    color: "var(--on-gold)",
                    boxShadow: "0 0 0 1.5px var(--gold-line)",
                  }}
                >
                  {initials(client.name)}
                </div>
                <div>
                  <h1 className="text-[18px] font-semibold" style={{ color: "var(--text-1)", letterSpacing: "-0.02em" }}>
                    {client.name}
                  </h1>
                  <p className="mt-0.5 text-[12px]" style={{ color: "var(--text-3)" }}>
                    Cliente desde {formatDate(client.createdAt)}
                  </p>
                </div>
              </div>
              <StatusBadge status={client.status} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <InfoRow icon={Phone} label="Teléfono" value={<span className="mono-data">{client.phone}</span>} />
              <InfoRow icon={Mail} label="Email" value={client.email} />
              <InfoRow icon={Search} label="Busca" value={client.lookingFor} />
              <InfoRow icon={MapPin} label="Zona" value={client.zone} />
              <InfoRow icon={DollarSign} label="Presupuesto" value={<span className="mono-data">{client.budget}</span>} />
              <InfoRow
                icon={Calendar}
                label="Último contacto"
                value={<UrgencyIndicator lastContact={client.lastContact} status={client.status} />}
              />
            </div>
          </div>

          {/* Follow-up card */}
          <div className="rounded-2xl p-6" style={cardStyle}>
            <h2 className="mb-3 text-[14px] font-semibold" style={{ color: "var(--text-1)" }}>
              Seguimiento
            </h2>
            <div className="flex items-center justify-between">
              <div>
                <p
                  className="text-[10px] font-semibold uppercase tracking-[0.06em]"
                  style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}
                >
                  Próximo seguimiento
                </p>
                <div className="mt-1.5">
                  <NextFollowupCell date={client.nextFollowup} />
                </div>
              </div>
              <button
                onClick={() => setEditOpen(true)}
                className="rounded-lg px-3 py-1.5 text-[12px] font-medium"
                style={ghostBtn}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-3)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-2)"; }}
              >
                Cambiar fecha
              </button>
            </div>
          </div>

          {/* Notes card */}
          <div className="rounded-2xl p-6" style={cardStyle}>
            <h2 className="mb-3 flex items-center gap-2 text-[14px] font-semibold" style={{ color: "var(--text-1)" }}>
              <FileText className="h-4 w-4" strokeWidth={1.75} style={{ color: "var(--text-3)" }} />
              Notas
            </h2>
            {client.notes ? (
              <p className="text-[13px] leading-relaxed" style={{ color: "var(--text-2)" }}>
                {client.notes}
              </p>
            ) : (
              <button
                onClick={() => setEditOpen(true)}
                className="text-[12px]"
                style={{ color: "var(--gold)" }}
              >
                Agregar notas...
              </button>
            )}
          </div>
        </motion.div>

        {/* Right column: history */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08, ease: "easeOut" }}
        >
          <ContactHistory clientId={client.id} history={client.history} />
        </motion.div>
      </div>

      <ClientForm isOpen={editOpen} client={client} onClose={() => setEditOpen(false)} />

      <DeleteDialog
        client={deleteOpen ? client : null}
        onConfirm={() => {
          deleteClient(client.id);
          router.push("/clientes");
        }}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
