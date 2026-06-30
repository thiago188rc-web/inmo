"use client";

import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { chartData } from "@/lib/mock-data";
import { ArrowUpRight, ChevronDown } from "lucide-react";

const GOLD = "#E5B567";

interface TooltipPayload {
  value: number;
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}) {
  if (active && payload && payload.length) {
    return (
      <div
        className="rounded-xl px-3 py-2"
        style={{
          backgroundColor: "var(--surface-3)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          border: "1px solid var(--border-strong)",
          boxShadow: "var(--shadow-md)",
        }}
      >
        <p className="text-[11px] font-medium" style={{ color: "var(--text-3)" }}>
          {label}
        </p>
        <p className="mt-0.5 text-[14px] font-bold mono-data" style={{ color: "var(--text-1)" }}>
          {payload[0].value}{" "}
          <span className="text-[11px] font-normal" style={{ color: "var(--text-3)" }}>
            consultas
          </span>
        </p>
      </div>
    );
  }
  return null;
}

export function ConsultationsChart() {
  const total = chartData.reduce((sum, d) => sum + d.consultas, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.18, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="rounded-2xl p-6"
      style={{
        backgroundColor: "var(--surface-2)",
        border: "1px solid var(--border)",
        boxShadow: "var(--hairline-top), var(--shadow-sm)",
      }}
    >
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h2
            className="text-[15px] font-semibold"
            style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}
          >
            Evolución de consultas
          </h2>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span
              className="text-[30px] font-bold mono-data"
              style={{ color: "var(--text-1)", letterSpacing: "-0.03em", lineHeight: 1 }}
            >
              {total}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-[12px]">
            <span className="flex items-center gap-0.5 font-semibold" style={{ color: "var(--success)" }}>
              <ArrowUpRight className="h-3 w-3" strokeWidth={2.25} />
              17%
            </span>
            <span style={{ color: "var(--text-3)" }}>vs. período anterior</span>
          </div>
        </div>

        {/* Range selector */}
        <button
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium"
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
          Últimos 30 días
          <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} style={{ color: "var(--text-3)" }} />
        </button>
      </div>

      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor={GOLD} stopOpacity={0.28} />
                <stop offset="55%"  stopColor={GOLD} stopOpacity={0.08} />
                <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
              </linearGradient>
              <filter id="goldGlow" x="-20%" y="-40%" width="140%" height="180%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <CartesianGrid
              strokeDasharray="0"
              stroke="#23232A"
              vertical={false}
              strokeWidth={1}
            />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: "#6E6E6C", fontFamily: "ui-monospace, monospace" }}
              tickLine={false}
              axisLine={false}
              interval={6}
              dy={4}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "#6E6E6C", fontFamily: "ui-monospace, monospace" }}
              tickLine={false}
              axisLine={false}
              width={44}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: "#3A3A41", strokeWidth: 1, strokeDasharray: "4 4" }}
            />
            {/* Gradient fill (no glow) */}
            <Area
              type="monotone"
              dataKey="consultas"
              stroke="none"
              fill="url(#goldFill)"
              dot={false}
              isAnimationActive
              animationDuration={1100}
            />
            {/* Glowing line on top */}
            <Area
              type="monotone"
              dataKey="consultas"
              stroke={GOLD}
              strokeWidth={2.5}
              fill="none"
              dot={false}
              activeDot={{ r: 5, fill: GOLD, stroke: "#161618", strokeWidth: 2.5 }}
              style={{ filter: "url(#goldGlow)" }}
              isAnimationActive
              animationDuration={1100}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
