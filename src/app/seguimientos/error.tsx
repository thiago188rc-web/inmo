"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function SeguimientosError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center py-24 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: "var(--danger-soft)" }}>
        <AlertTriangle className="h-5 w-5" strokeWidth={1.75} style={{ color: "var(--danger)" }} />
      </div>
      <p className="mt-3 text-[13px] font-medium" style={{ color: "var(--text-1)" }}>
        Error al cargar los seguimientos
      </p>
      <p className="mt-1 text-[12px]" style={{ color: "var(--text-3)" }}>
        {error.message ?? "Ocurrió un error inesperado."}
      </p>
      <button
        onClick={reset}
        className="mt-4 flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium"
        style={{ backgroundColor: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-2)" }}
      >
        <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
        Reintentar
      </button>
    </div>
  );
}
