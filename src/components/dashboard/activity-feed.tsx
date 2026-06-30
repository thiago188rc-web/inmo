"use client";

import { motion } from "framer-motion";
import { Users, CalendarCheck, Building2, Handshake } from "lucide-react";
import { recentActivity } from "@/lib/mock-data";
import type { ActivityItem } from "@/types";

const typeConfig: Record<
  string,
  { icon: React.ElementType; iconBg: string; iconColor: string }
> = {
  lead:      { icon: Users,        iconBg: "var(--violet-soft)",  iconColor: "var(--violet)"  },
  visit:     { icon: CalendarCheck, iconBg: "var(--info-soft)",   iconColor: "var(--info)"    },
  property:  { icon: Building2,    iconBg: "var(--gold-soft)",    iconColor: "var(--gold)"    },
  operation: { icon: Handshake,    iconBg: "var(--success-soft)", iconColor: "var(--success)" },
};

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.055 } },
};

const itemVariants = {
  hidden:  { opacity: 0, x: -8 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

function ActivityRow({ item, isLast }: { item: ActivityItem; isLast: boolean }) {
  const config = typeConfig[item.type] ?? typeConfig.lead;
  const Icon = config.icon;

  return (
    <motion.div variants={itemVariants} className="flex items-start gap-3">
      {/* Timeline column */}
      <div className="flex flex-col items-center self-stretch">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]"
          style={{
            backgroundColor: config.iconBg,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)",
          }}
        >
          <Icon strokeWidth={1.75} style={{ height: 14, width: 14, color: config.iconColor }} />
        </div>
        {!isLast && (
          <div
            className="mt-1 w-px flex-1"
            style={{ minHeight: 14, backgroundColor: "var(--border)" }}
          />
        )}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1 pb-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[13px] font-semibold" style={{ color: "var(--text-1)" }}>
            {item.title}
          </p>
          <span
            className="shrink-0 text-[11px] mono-data"
            style={{ color: "var(--text-3)" }}
          >
            {item.time}
          </span>
        </div>
        <p className="mt-0.5 text-[12px] leading-snug" style={{ color: "var(--text-3)" }}>
          {item.description}
        </p>
      </div>
    </motion.div>
  );
}

export function ActivityFeed() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.22, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="rounded-2xl p-6"
      style={{
        backgroundColor: "var(--surface-2)",
        border: "1px solid var(--border)",
        boxShadow: "var(--hairline-top), var(--shadow-sm)",
      }}
    >
      <div className="mb-5 flex items-center justify-between">
        <h2
          className="text-[15px] font-semibold"
          style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}
        >
          Actividad reciente
        </h2>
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
          Ver todo
        </button>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col"
      >
        {recentActivity.map((item, i) => (
          <ActivityRow
            key={item.id}
            item={item}
            isLast={i === recentActivity.length - 1}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}
