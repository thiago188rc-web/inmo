"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, X, MoreHorizontal, Edit2, Trash2, Users } from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useClients } from "@/contexts/clients-context";
import { StatusBadge } from "./status-badge";
import { UrgencyIndicator, NextFollowupCell, daysSince, getUrgency } from "./urgency-indicator";
import { WhatsAppButton } from "./whatsapp-button";
import type { Client, ClientStatus } from "@/types/client";

const STATUS_FILTERS: Array<{ key: ClientStatus | "todos" | "urgentes"; label: string }> = [
  { key: "todos", label: "Todos" },
  { key: "urgentes", label: "Sin seguimiento" },
  { key: "nuevo", label: "Nuevos" },
  { key: "contactado", label: "Contactados" },
  { key: "visita_programada", label: "Visita programada" },
  { key: "oferta_enviada", label: "Oferta enviada" },
  { key: "negociacion", label: "Negociación" },
  { key: "cerrado", label: "Cerrados" },
  { key: "perdido", label: "Perdidos" },
];

type FilterKey = ClientStatus | "todos" | "urgentes";

function urgencySort(a: Client, b: Client): number {
  const inactive = (s: ClientStatus) => s === "cerrado" || s === "perdido";
  if (!inactive(a.status) && inactive(b.status)) return -1;
  if (inactive(a.status) && !inactive(b.status)) return 1;
  if (!inactive(a.status) && !inactive(b.status)) {
    return daysSince(b.lastContact) - daysSince(a.lastContact);
  }
  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
}

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

function RowMenu({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          onClick={(e) => e.stopPropagation()}
          className="flex h-7 w-7 items-center justify-center rounded-md"
          style={{ color: "var(--text-3)", transition: "background-color 120ms ease, color 120ms ease" }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.backgroundColor = "var(--surface-4)";
            el.style.color = "var(--text-1)";
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.backgroundColor = "transparent";
            el.style.color = "var(--text-3)";
          }}
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          sideOffset={4}
          align="end"
          className="z-50 min-w-[150px] overflow-hidden rounded-xl p-1"
          style={{
            backgroundColor: "var(--surface-2)",
            border: "1px solid var(--border)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <DropdownMenu.Item
            onSelect={onEdit}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-[12.5px] font-medium outline-none data-[highlighted]:bg-[var(--surface-3)]"
            style={{ color: "var(--text-2)" }}
          >
            <Edit2 className="h-3.5 w-3.5" strokeWidth={1.75} style={{ color: "var(--text-3)" }} />
            Editar
          </DropdownMenu.Item>
          <DropdownMenu.Item
            onSelect={onDelete}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-[12.5px] font-medium outline-none data-[highlighted]:bg-[var(--danger-soft)]"
            style={{ color: "var(--danger)" }}
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            Eliminar
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

const rowVariants = {
  hidden: { opacity: 0, y: 6 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, delay: i * 0.03, ease: "easeOut" },
  }),
};

const GRID = "grid-cols-[2.2fr_1fr_1fr_1.1fr_1fr_1.1fr_auto]";

interface ClientsTableProps {
  onNew: () => void;
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
}

export function ClientsTable({ onNew, onEdit, onDelete }: ClientsTableProps) {
  const router = useRouter();
  const { clients } = useClients();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterKey>("todos");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const urgentCount = useMemo(
    () =>
      clients.filter((c) => getUrgency(daysSince(c.lastContact), c.status) === "critical").length,
    [clients]
  );

  const filtered = useMemo(() => {
    let result = [...clients];
    if (filter === "urgentes") {
      result = result.filter((c) => getUrgency(daysSince(c.lastContact), c.status) === "critical");
    } else if (filter !== "todos") {
      result = result.filter((c) => c.status === filter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.phone.includes(q) ||
          c.zone.toLowerCase().includes(q) ||
          c.lookingFor.toLowerCase().includes(q) ||
          c.budget.toLowerCase().includes(q)
      );
    }
    return result.sort(urgencySort);
  }, [clients, filter, search]);

  const countFor = (key: FilterKey) => {
    if (key === "todos") return clients.length;
    if (key === "urgentes") return urgentCount;
    return clients.filter((c) => c.status === key).length;
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Page header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold" style={{ color: "var(--text-1)", letterSpacing: "-0.02em" }}>
            Clientes
          </h1>
          <p className="mt-0.5 text-[13px]" style={{ color: "var(--text-3)" }}>
            <span className="mono-data">{clients.length}</span> clientes
            {urgentCount > 0 && (
              <span style={{ color: "var(--danger)" }}>
                {" · "}
                <span className="mono-data font-medium">{urgentCount}</span> sin seguimiento urgente
              </span>
            )}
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
          Nuevo cliente
        </motion.button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute inset-y-0 left-3.5 my-auto h-4 w-4"
          strokeWidth={1.75}
          style={{ color: "var(--text-3)" }}
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre, teléfono, zona o búsqueda..."
          className="w-full rounded-lg py-2.5 pl-10 pr-9 text-[13px] outline-none"
          style={{
            backgroundColor: "var(--surface-3)",
            border: "1px solid var(--border)",
            color: "var(--text-1)",
            transition: "border-color 150ms ease, box-shadow 150ms ease",
          }}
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
            className="absolute inset-y-0 right-3 my-auto"
            style={{ color: "var(--text-3)" }}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
        {STATUS_FILTERS.map((f) => {
          const count = countFor(f.key);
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
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div
        className="overflow-hidden rounded-2xl"
        style={{
          backgroundColor: "var(--surface-2)",
          border: "1px solid var(--border)",
          boxShadow: "var(--hairline-top), var(--shadow-sm)",
        }}
      >
        {/* Table head */}
        <div
          className={`grid ${GRID} gap-x-4 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.06em]`}
          style={{
            backgroundColor: "var(--surface-1)",
            borderBottom: "1px solid var(--border)",
            color: "var(--text-3)",
            fontFamily: "var(--font-mono)",
          }}
        >
          <span>Cliente</span>
          <span>Zona</span>
          <span>Presupuesto</span>
          <span>Último contacto</span>
          <span>Próx. seguimiento</span>
          <span>Estado</span>
          <span />
        </div>

        {/* Rows */}
        <AnimatePresence mode="wait">
          {filtered.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-16 text-center"
            >
              <div
                className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{ backgroundColor: "var(--surface-3)" }}
              >
                <Users className="h-5 w-5" strokeWidth={1.5} style={{ color: "var(--text-4)" }} />
              </div>
              <p className="text-[13px] font-medium" style={{ color: "var(--text-2)" }}>
                {search ? "Sin resultados" : "No hay clientes en esta categoría"}
              </p>
              <p className="mt-1 text-[12px]" style={{ color: "var(--text-3)" }}>
                {search ? `Ningún cliente coincide con "${search}"` : "Creá un nuevo cliente para empezar"}
              </p>
            </motion.div>
          ) : (
            <motion.div key="list">
              {filtered.map((client, i) => {
                const isInactive = client.status === "cerrado" || client.status === "perdido";
                const level = getUrgency(daysSince(client.lastContact), client.status);
                const railColor =
                  level === "critical" ? "var(--danger)" : level === "warning" ? "var(--warning)" : null;
                const isHovered = hoveredId === client.id;

                return (
                  <motion.div
                    key={client.id}
                    custom={i}
                    variants={rowVariants}
                    initial="hidden"
                    animate="visible"
                    onClick={() => router.push(`/clientes/${client.id}`)}
                    onMouseEnter={() => setHoveredId(client.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className={`group relative grid cursor-pointer ${GRID} items-center gap-x-4 px-4 py-3`}
                    style={{
                      borderBottom: i < filtered.length - 1 ? "1px solid var(--border-subtle)" : "none",
                      backgroundColor: isHovered ? "var(--surface-3)" : "transparent",
                      opacity: isInactive ? 0.55 : 1,
                      transition: "background-color 120ms ease",
                    }}
                  >
                    {/* Urgency rail */}
                    {railColor && (
                      <span
                        className="absolute inset-y-0 left-0 w-[2.5px]"
                        style={{ backgroundColor: railColor }}
                      />
                    )}

                    {/* Client name + avatar */}
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                        style={{
                          backgroundColor: "var(--surface-4)",
                          color: "var(--text-2)",
                          border: "1px solid var(--border)",
                        }}
                      >
                        {initials(client.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold" style={{ color: "var(--text-1)" }}>
                          {client.name}
                        </p>
                        <p className="mt-0.5 truncate text-[11px]" style={{ color: "var(--text-3)" }}>
                          {client.lookingFor}
                        </p>
                      </div>
                    </div>

                    <span className="truncate text-[13px]" style={{ color: "var(--text-2)" }}>
                      {client.zone}
                    </span>
                    <span className="truncate text-[13px] mono-data" style={{ color: "var(--text-2)" }}>
                      {client.budget}
                    </span>

                    <UrgencyIndicator lastContact={client.lastContact} status={client.status} />

                    <NextFollowupCell date={client.nextFollowup} />

                    <StatusBadge status={client.status} />

                    {/* Actions */}
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <WhatsAppButton phone={client.phone} small />
                      <RowMenu onEdit={() => onEdit(client)} onDelete={() => onDelete(client)} />
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {filtered.length > 0 && (
        <p className="text-center text-[11px] mono-data" style={{ color: "var(--text-4)" }}>
          Mostrando {filtered.length} de {clients.length} clientes
        </p>
      )}
    </div>
  );
}
