"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Phone,
  MessageCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { useSeguimientos } from "@/contexts/seguimiento-context";
import { RegistrarLlamadaDialog } from "./registrar-llamada-dialog";
import { ReprogramarDialog } from "./reprogramar-dialog";
import type { Seguimiento } from "@/types/seguimiento";

type DisplayStatus = "realizado" | "vencido" | "hoy" | "pendiente";
type FilterTab = "todos" | "vencidos" | "hoy" | "proximos" | "realizados";

const STATUS_STYLES: Record<DisplayStatus, { label: string; bg: string; text: string; dot: string }> = {
  realizado: { label: "Realizado", bg: "var(--success-soft)", text: "var(--success)", dot: "var(--success)" },
  vencido:   { label: "Vencido",   bg: "var(--danger-soft)",  text: "var(--danger)",  dot: "var(--danger)"  },
  hoy:       { label: "Hoy",       bg: "var(--gold-soft)",    text: "var(--gold)",    dot: "var(--gold)"    },
  pendiente: { label: "Pendiente", bg: "var(--info-soft)",    text: "var(--info)",    dot: "var(--info)"    },
};

const PRIORITY_STYLES = {
  alta:  { label: "Alta",  rail: "var(--danger)",  bg: "var(--danger-soft)",  text: "var(--danger)"  },
  media: { label: "Media", rail: "var(--warning)", bg: "var(--warning-soft)", text: "var(--warning)" },
  baja:  { label: "Baja",  rail: "var(--text-4)",  bg: "var(--surface-4)",    text: "var(--text-2)"  },
};

function initials(name: string): string {
  return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
}

function todayYMD(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function parseYMD(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatDate(ymd: string): string {
  return parseYMD(ymd).toLocaleDateString("es-AR", { day: "numeric", month: "short" });
}

function addDays(ymd: string, n: number): string {
  const d = parseYMD(ymd);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function daysDiff(from: string, to: string): number {
  return Math.round((parseYMD(to).getTime() - parseYMD(from).getTime()) / 86400000);
}

function getDisplayStatus(seg: Seguimiento, today: string): DisplayStatus {
  if (seg.status === "realizado") return "realizado";
  if (seg.nextFollowUpDate < today) return "vencido";
  if (seg.nextFollowUpDate === today) return "hoy";
  return "pendiente";
}

function statusRank(key: DisplayStatus): number {
  return { vencido: 0, hoy: 1, pendiente: 2, realizado: 3 }[key];
}

const TABS: { key: FilterTab; label: string }[] = [
  { key: "todos", label: "Todos" },
  { key: "vencidos", label: "Vencidos" },
  { key: "hoy", label: "Hoy" },
  { key: "proximos", label: "Próximos 7 días" },
  { key: "realizados", label: "Realizados" },
];

function ActionBtn({
  children,
  title,
  onClick,
  disabled = false,
  variant,
  active,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  variant: "info" | "whatsapp" | "warning" | "success";
  active?: boolean;
}) {
  const palette = {
    info:     { hoverBg: "var(--info-soft)",    hoverColor: "var(--info)"    },
    whatsapp: { hoverBg: "rgba(34,164,90,0.14)", hoverColor: "#22A45A"        },
    warning:  { hoverBg: "var(--warning-soft)", hoverColor: "var(--warning)" },
    success:  { hoverBg: "var(--success-soft)", hoverColor: "var(--success)" },
  }[variant];

  return (
    <button
      title={title}
      onClick={onClick}
      disabled={disabled}
      className="flex h-8 w-8 items-center justify-center rounded-lg"
      style={{
        backgroundColor: active ? "var(--success-soft)" : "var(--surface-2)",
        border: "1px solid var(--border)",
        color: active ? "var(--success)" : "var(--text-2)",
        cursor: disabled ? "default" : "pointer",
        transition: "background-color 120ms ease, color 120ms ease, border-color 120ms ease",
      }}
      onMouseEnter={(e) => {
        if (disabled) return;
        const el = e.currentTarget as HTMLElement;
        el.style.backgroundColor = palette.hoverBg;
        el.style.color = palette.hoverColor;
        el.style.borderColor = "transparent";
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        const el = e.currentTarget as HTMLElement;
        el.style.backgroundColor = active ? "var(--success-soft)" : "var(--surface-2)";
        el.style.color = active ? "var(--success)" : "var(--text-2)";
        el.style.borderColor = "var(--border)";
      }}
    >
      {children}
    </button>
  );
}

export function SeguimientosTable() {
  const { seguimientos, marcarRealizado, reprogramar, registrarLlamada } = useSeguimientos();

  const [today, setToday] = useState("2026-06-28");
  useEffect(() => { setToday(todayYMD()); }, []);

  const sevenDaysAhead = useMemo(() => addDays(today, 7), [today]);

  const [activeFilter, setActiveFilter] = useState<FilterTab>("todos");
  const [priorityFilter, setPriorityFilter] = useState<"todas" | "alta" | "media" | "baja">("todas");
  const [search, setSearch] = useState("");
  const [registrandoLlamada, setRegistrandoLlamada] = useState<Seguimiento | null>(null);
  const [reprogramando, setReprogramando] = useState<Seguimiento | null>(null);

  const counts = useMemo(
    () => ({
      todos: seguimientos.length,
      vencidos: seguimientos.filter((s) => s.status !== "realizado" && s.nextFollowUpDate < today).length,
      hoy: seguimientos.filter((s) => s.status !== "realizado" && s.nextFollowUpDate === today).length,
      proximos: seguimientos.filter(
        (s) => s.status !== "realizado" && s.nextFollowUpDate > today && s.nextFollowUpDate <= sevenDaysAhead
      ).length,
      realizados: seguimientos.filter((s) => s.status === "realizado").length,
    }),
    [seguimientos, today, sevenDaysAhead]
  );

  const filtered = useMemo(() => {
    let list = [...seguimientos];
    switch (activeFilter) {
      case "vencidos": list = list.filter((s) => s.status !== "realizado" && s.nextFollowUpDate < today); break;
      case "hoy": list = list.filter((s) => s.status !== "realizado" && s.nextFollowUpDate === today); break;
      case "proximos": list = list.filter((s) => s.status !== "realizado" && s.nextFollowUpDate > today && s.nextFollowUpDate <= sevenDaysAhead); break;
      case "realizados": list = list.filter((s) => s.status === "realizado"); break;
    }
    if (priorityFilter !== "todas") list = list.filter((s) => s.priority === priorityFilter);
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter(
        (s) => s.clientName.toLowerCase().includes(q) || (s.propertyTitle?.toLowerCase().includes(q) ?? false)
      );
    }
    list.sort((a, b) => {
      const ra = statusRank(getDisplayStatus(a, today));
      const rb = statusRank(getDisplayStatus(b, today));
      if (ra !== rb) return ra - rb;
      return a.nextFollowUpDate.localeCompare(b.nextFollowUpDate);
    });
    return list;
  }, [seguimientos, activeFilter, priorityFilter, search, today, sevenDaysAhead]);

  function handleWhatsApp(phone: string, name: string) {
    const cleaned = phone.replace(/\D/g, "");
    const wa = cleaned.startsWith("549") ? cleaned : `549${cleaned}`;
    window.open(
      `https://wa.me/${wa}?text=${encodeURIComponent(`Hola ${name}, te contacto desde DOUP Propiedades.`)}`,
      "_blank"
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Filter tabs */}
        <div className="flex flex-wrap gap-1.5">
          {TABS.map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveFilter(tab.key)}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium"
                style={{
                  backgroundColor: isActive ? "var(--gold-soft)" : "var(--surface-3)",
                  border: isActive ? "1px solid var(--gold-line)" : "1px solid var(--border)",
                  color: isActive ? "var(--gold)" : "var(--text-2)",
                  transition: "all 150ms ease",
                }}
              >
                {tab.label}
                <span
                  className="rounded px-1 py-px text-[10px] font-bold mono-data"
                  style={{
                    backgroundColor: isActive ? "var(--gold-line)" : "var(--surface-4)",
                    color: isActive ? "var(--gold)" : "var(--text-3)",
                  }}
                >
                  {counts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + priority */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
              strokeWidth={1.75}
              style={{ color: "var(--text-3)" }}
            />
            <input
              type="text"
              placeholder="Buscar cliente o propiedad..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-56 rounded-lg pl-8 pr-3 text-[12.5px] outline-none"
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
          </div>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as typeof priorityFilter)}
            className="h-9 rounded-lg px-2.5 text-[12.5px] outline-none"
            style={{
              backgroundColor: "var(--surface-3)",
              border: "1px solid var(--border)",
              color: "var(--text-2)",
              cursor: "pointer",
              transition: "border-color 150ms ease",
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = "var(--gold)"; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
          >
            <option value="todas">Prioridad: Todas</option>
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="baja">Baja</option>
          </select>
        </div>
      </div>

      {/* Card list */}
      <AnimatePresence mode="popLayout">
        {filtered.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center rounded-2xl py-16 text-center"
            style={{
              backgroundColor: "var(--surface-2)",
              border: "1px solid var(--border)",
              boxShadow: "var(--hairline-top), var(--shadow-sm)",
            }}
          >
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl"
              style={{ backgroundColor: "var(--surface-3)" }}
            >
              <Clock strokeWidth={1.5} style={{ height: 22, width: 22, color: "var(--text-4)" }} />
            </div>
            <p className="mt-3 text-[13px] font-medium" style={{ color: "var(--text-2)" }}>
              Sin seguimientos
            </p>
            <p className="mt-0.5 text-[11px]" style={{ color: "var(--text-3)" }}>
              {search.trim() ? `Sin resultados para "${search}"` : "No hay seguimientos en esta categoría."}
            </p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {filtered.map((seg, i) => {
              const statusKey = getDisplayStatus(seg, today);
              const statusStyle = STATUS_STYLES[statusKey];
              const priorityStyle = PRIORITY_STYLES[seg.priority];
              const isRealizado = seg.status === "realizado";
              const isVencido = statusKey === "vencido";

              let followUpText = "—";
              let followUpSub = "";
              let followUpColor = "var(--text-3)";

              if (!isRealizado) {
                if (isVencido) {
                  const days = Math.abs(daysDiff(seg.nextFollowUpDate, today));
                  followUpText = formatDate(seg.nextFollowUpDate);
                  followUpSub = `hace ${days} día${days !== 1 ? "s" : ""}`;
                  followUpColor = "var(--danger)";
                } else if (statusKey === "hoy") {
                  followUpText = "Hoy";
                  followUpColor = "var(--gold)";
                } else {
                  const days = daysDiff(today, seg.nextFollowUpDate);
                  followUpText = formatDate(seg.nextFollowUpDate);
                  followUpSub = `en ${days} día${days !== 1 ? "s" : ""}`;
                  followUpColor = "var(--text-1)";
                }
              }

              return (
                <motion.div
                  key={seg.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: isRealizado ? 0.62 : 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.25, delay: i * 0.02 }}
                  whileHover={{ y: -2 }}
                  className="group relative overflow-hidden rounded-2xl"
                  style={{
                    backgroundColor: "var(--surface-2)",
                    border: "1px solid var(--border)",
                    boxShadow: "var(--hairline-top), var(--shadow-sm)",
                    transition: "border-color 160ms ease",
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border-strong)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; }}
                >
                  {/* Priority rail */}
                  <span
                    className="absolute inset-y-0 left-0 w-[3px]"
                    style={{ backgroundColor: priorityStyle.rail }}
                  />

                  <div className="p-4 pl-5">
                    {/* Top row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[12px] font-bold"
                          style={{
                            backgroundColor: "var(--surface-4)",
                            color: "var(--text-2)",
                            border: "1px solid var(--border)",
                          }}
                        >
                          {initials(seg.clientName)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-semibold" style={{ color: "var(--text-1)" }}>
                            {seg.clientName}
                          </p>
                          <p className="mt-0.5 truncate text-[11.5px] mono-data" style={{ color: "var(--text-3)" }}>
                            {seg.clientPhone}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold"
                          style={{ backgroundColor: statusStyle.bg, color: statusStyle.text }}
                        >
                          <span
                            className={`h-[5px] w-[5px] shrink-0 rounded-full ${isVencido ? "dot-pulse" : ""}`}
                            style={{ backgroundColor: statusStyle.dot }}
                          />
                          {statusStyle.label}
                        </span>
                        <span
                          className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold"
                          style={{ backgroundColor: priorityStyle.bg, color: priorityStyle.text }}
                        >
                          {priorityStyle.label}
                        </span>
                      </div>
                    </div>

                    {/* Interés */}
                    <div className="mt-3 flex items-center gap-2">
                      <span
                        className="text-[10px] font-semibold uppercase tracking-[0.06em]"
                        style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}
                      >
                        Interés
                      </span>
                      {seg.propertyTitle ? (
                        <p className="truncate text-[13px]" style={{ color: "var(--text-2)" }}>
                          {seg.propertyTitle}
                        </p>
                      ) : (
                        <p className="text-[12px] italic" style={{ color: "var(--text-4)" }}>
                          Sin propiedad asignada
                        </p>
                      )}
                    </div>

                    {/* Footer */}
                    <div
                      className="mt-3.5 flex items-center justify-between gap-3 pt-3.5"
                      style={{ borderTop: "1px solid var(--border-subtle)" }}
                    >
                      <div className="flex items-center gap-5">
                        {/* Próximo */}
                        <div>
                          <p
                            className="text-[10px] font-semibold uppercase tracking-[0.06em]"
                            style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}
                          >
                            Próximo
                          </p>
                          <div className="mt-0.5 flex items-baseline gap-1.5">
                            <span className="text-[13px] font-semibold mono-data" style={{ color: followUpColor }}>
                              {followUpText}
                            </span>
                            {followUpSub && (
                              <span className="text-[11px]" style={{ color: "var(--text-3)" }}>
                                {followUpSub}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Último contacto */}
                        <div>
                          <p
                            className="text-[10px] font-semibold uppercase tracking-[0.06em]"
                            style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}
                          >
                            Último
                          </p>
                          <div className="mt-0.5 flex items-center gap-1.5">
                            <span className="text-[13px] mono-data" style={{ color: "var(--text-2)" }}>
                              {formatDate(seg.lastContactDate)}
                            </span>
                            {seg.lastContactNote && (
                              <span className="hidden max-w-[180px] truncate text-[11px] lg:inline" style={{ color: "var(--text-3)" }}>
                                · {seg.lastContactNote}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex shrink-0 items-center gap-1.5">
                        <ActionBtn title="Registrar llamada" variant="info" onClick={() => setRegistrandoLlamada(seg)}>
                          <Phone className="h-[15px] w-[15px]" strokeWidth={1.75} />
                        </ActionBtn>
                        <ActionBtn title="Enviar WhatsApp" variant="whatsapp" onClick={() => handleWhatsApp(seg.clientPhone, seg.clientName)}>
                          <MessageCircle className="h-[15px] w-[15px]" strokeWidth={1.75} />
                        </ActionBtn>
                        <ActionBtn title="Reprogramar seguimiento" variant="warning" onClick={() => setReprogramando(seg)}>
                          <CalendarClock className="h-[15px] w-[15px]" strokeWidth={1.75} />
                        </ActionBtn>
                        <ActionBtn
                          title={isRealizado ? "Ya marcado como realizado" : "Marcar como realizado"}
                          variant="success"
                          active={isRealizado}
                          disabled={isRealizado}
                          onClick={() => { if (!isRealizado) marcarRealizado(seg.id); }}
                        >
                          <CheckCircle2 className="h-[15px] w-[15px]" strokeWidth={1.75} />
                        </ActionBtn>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      {/* Dialogs */}
      <RegistrarLlamadaDialog
        seguimiento={registrandoLlamada}
        onConfirm={(id, note, date) => {
          registrarLlamada(id, note, date);
          setRegistrandoLlamada(null);
        }}
        onCancel={() => setRegistrandoLlamada(null)}
      />
      <ReprogramarDialog
        seguimiento={reprogramando}
        onConfirm={(id, newDate) => {
          reprogramar(id, newDate);
          setReprogramando(null);
        }}
        onCancel={() => setReprogramando(null)}
      />
    </div>
  );
}
