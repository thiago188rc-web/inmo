"use client";

import { motion } from "framer-motion";
import { useSeguimientos } from "@/contexts/seguimiento-context";
import { SeguimientoStatsCards } from "@/components/seguimientos/stats-cards";
import { SeguimientosTable } from "@/components/seguimientos/seguimientos-table";

export default function SeguimientosPage() {
  const { seguimientos } = useSeguimientos();

  const pendientes = seguimientos.filter((s) => s.status !== "realizado").length;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <h1 className="text-[18px] font-semibold" style={{ color: "var(--text-1)", letterSpacing: "-0.02em" }}>
          Seguimientos
        </h1>
        <p className="mt-0.5 text-[13px]" style={{ color: "var(--text-3)" }}>
          <span className="mono-data">{seguimientos.length}</span> registrados ·{" "}
          <span className="mono-data">{pendientes}</span> pendientes
        </p>
      </motion.div>

      <SeguimientoStatsCards />

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3, ease: "easeOut" }}
      >
        <SeguimientosTable />
      </motion.div>
    </div>
  );
}
