"use client";

import { motion } from "framer-motion";
import { MessageCircle, Phone, Calendar, Check } from "lucide-react";
import { followUps } from "@/lib/mock-data";
import type { LeadStatus } from "@/types";

const statusLabels: Record<LeadStatus, string> = {
  nuevo:          "Nuevo",
  contactado:     "Contactado",
  interesado:     "Interesado",
  en_negociacion: "En negociación",
  cerrado:        "Cerrado",
  perdido:        "Perdido",
};

function urgency(days: number): { label: string; color: string; soft: string } {
  if (days >= 7) return { label: "Vencido",    color: "var(--danger)",  soft: "var(--danger-soft)"  };
  if (days >= 5) return { label: "Urgente",    color: "var(--warning)", soft: "var(--warning-soft)" };
  if (days >= 4) return { label: "Pronto",     color: "var(--info)",    soft: "var(--info-soft)"    };
  return            { label: "Programado", color: "var(--violet)",  soft: "var(--violet-soft)"  };
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const cardVariants = {
  hidden:  { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

function ActionButton({
  icon: Icon,
  variant,
  href,
}: {
  icon: React.ElementType;
  variant: "whatsapp" | "ghost";
  href?: string;
}) {
  const isWa = variant === "whatsapp";
  const content = (
    <motion.span
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      className="flex h-8 w-8 items-center justify-center rounded-lg"
      style={
        isWa
          ? {
              backgroundColor: "#22A45A",
              color: "#FFFFFF",
              boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
            }
          : {
              backgroundColor: "var(--surface-2)",
              border: "1px solid var(--border)",
              color: "var(--text-2)",
            }
      }
    >
      <Icon className="h-[15px] w-[15px]" strokeWidth={1.75} />
    </motion.span>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
        {content}
      </a>
    );
  }
  return <button type="button">{content}</button>;
}

export function FollowUpsTable() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.28, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="rounded-2xl p-6"
      style={{
        backgroundColor: "var(--surface-2)",
        border: "1px solid var(--border)",
        boxShadow: "var(--hairline-top), var(--shadow-sm)",
      }}
    >
      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2
            className="text-[15px] font-semibold"
            style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}
          >
            Seguimientos prioritarios
          </h2>
          <p className="mt-0.5 text-[12px]" style={{ color: "var(--text-3)" }}>
            Clientes sin contacto reciente
          </p>
        </div>
        <button
          className="text-[12px] font-medium"
          style={{ color: "var(--gold)", transition: "color 120ms ease" }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.color = "var(--gold-hover)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.color = "var(--gold)";
          }}
        >
          Ver todos
        </button>
      </div>

      {/* Cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide"
      >
        {followUps.map((item) => {
          const urg = urgency(item.daysSince);

          return (
            <motion.div
              key={item.id}
              variants={cardVariants}
              className="group relative flex w-[252px] shrink-0 flex-col overflow-hidden rounded-xl"
              style={{
                backgroundColor: "var(--surface-3)",
                border: "1px solid var(--border-subtle)",
                transition: "border-color 160ms ease, transform 160ms ease",
              }}
              whileHover={{ y: -2 }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "var(--border-strong)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "var(--border-subtle)";
              }}
            >
              {/* Top color rail */}
              <div className="h-[3px] w-full" style={{ backgroundColor: urg.color }} />

              <div className="flex flex-1 flex-col p-4">
                {/* Urgency + time */}
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-md px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide"
                    style={{ backgroundColor: urg.soft, color: urg.color }}
                  >
                    {urg.label}
                  </span>
                  <span className="text-[11px] mono-data" style={{ color: "var(--text-3)" }}>
                    {item.lastContact}
                  </span>
                </div>

                {/* Name */}
                <p className="mt-3 text-[14px] font-semibold" style={{ color: "var(--text-1)" }}>
                  {item.clientName}
                </p>

                {/* Interest */}
                <p
                  className="mt-1 text-[12px] leading-snug"
                  style={{ color: "var(--text-3)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}
                >
                  {item.interest}
                </p>

                {/* Status */}
                <div className="mt-2.5">
                  <span className="text-[11px] font-medium" style={{ color: "var(--text-2)" }}>
                    {statusLabels[item.status]}
                  </span>
                </div>

                {/* Actions */}
                <div className="mt-3 flex items-center gap-1.5 pt-3" style={{ borderTop: "1px solid var(--border-subtle)" }}>
                  <ActionButton icon={MessageCircle} variant="whatsapp" href={`https://wa.me/54${item.phone}`} />
                  <ActionButton icon={Phone} variant="ghost" />
                  <ActionButton icon={Calendar} variant="ghost" />
                  <ActionButton icon={Check} variant="ghost" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
}
