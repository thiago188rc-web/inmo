"use client";

import { motion } from "framer-motion";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import {
  Users,
  Briefcase,
  CalendarCheck,
  Bell,
  Building2,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from "lucide-react";
import { stats } from "@/lib/mock-data";

const iconMap = {
  Users,
  Briefcase,
  CalendarCheck,
  Bell,
  Building2,
  TrendingUp,
};

const colorMap: Record<string, { iconBg: string; iconColor: string; chart: string }> = {
  violet:  { iconBg: "var(--violet-soft)",  iconColor: "var(--violet)",  chart: "#9B8AF2" },
  info:    { iconBg: "var(--info-soft)",    iconColor: "var(--info)",    chart: "#5B9DF5" },
  gold:    { iconBg: "var(--gold-soft)",    iconColor: "var(--gold)",    chart: "#E5B567" },
  warning: { iconBg: "var(--warning-soft)", iconColor: "var(--warning)", chart: "#F1B24A" },
  success: { iconBg: "var(--success-soft)", iconColor: "var(--success)", chart: "#4ED7A0" },
};

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] } },
};

function Sparkline({ data, color, id }: { data: number[]; color: string; id: string }) {
  const series = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={series} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={color} stopOpacity={0.28} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={2}
          fill={`url(#spark-${id})`}
          dot={false}
          isAnimationActive
          animationDuration={900}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function StatsCards() {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-2 gap-4 lg:grid-cols-3"
    >
      {stats.map((stat) => {
        const Icon = iconMap[stat.icon as keyof typeof iconMap];
        const colors = colorMap[stat.color] ?? colorMap.gold;
        const isPositive = stat.change > 0;
        const isNeutral = stat.change === 0;
        const TrendIcon = isNeutral ? Minus : isPositive ? ArrowUpRight : ArrowDownRight;
        const trendColor = isNeutral
          ? "var(--text-3)"
          : isPositive
          ? "var(--success)"
          : "var(--danger)";

        return (
          <motion.div
            key={stat.id}
            variants={cardVariants}
            whileHover={{ y: -3 }}
            className="group relative flex flex-col overflow-hidden rounded-2xl"
            style={{
              backgroundColor: "var(--surface-2)",
              border: "1px solid var(--border)",
              boxShadow: "var(--hairline-top), var(--shadow-sm)",
              transition: "border-color 200ms ease, box-shadow 200ms ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = "var(--border-strong)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
            }}
          >
            <div className="px-5 pt-5">
              {/* Icon + label */}
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]"
                  style={{
                    backgroundColor: colors.iconBg,
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
                  }}
                >
                  {Icon && (
                    <Icon strokeWidth={1.75} style={{ height: 17, width: 17, color: colors.iconColor }} />
                  )}
                </div>
                <span className="text-[12.5px] font-medium" style={{ color: "var(--text-2)" }}>
                  {stat.title}
                </span>
              </div>

              {/* Value */}
              <div
                className="mt-3.5 text-[27px] font-bold mono-data"
                style={{ color: "var(--text-1)", letterSpacing: "-0.03em", lineHeight: 1 }}
              >
                {stat.value}
              </div>

              {/* Trend */}
              <div className="mt-2 flex items-center gap-1.5 text-[12px]">
                <span className="flex items-center gap-0.5 font-semibold" style={{ color: trendColor }}>
                  <TrendIcon className="h-3 w-3" strokeWidth={2.25} />
                  {!isNeutral && `${Math.abs(stat.change)}%`}
                  {isNeutral && "0%"}
                </span>
                <span style={{ color: "var(--text-3)" }}>{stat.changeLabel}</span>
              </div>
            </div>

            {/* Sparkline */}
            <div className="mt-3 h-12 w-full">
              <Sparkline data={stat.spark} color={colors.chart} id={stat.id} />
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
