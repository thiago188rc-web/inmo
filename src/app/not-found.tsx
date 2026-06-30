import Link from "next/link";
import { Building2 } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6" style={{ backgroundColor: "var(--canvas)" }}>
      <div
        className="w-full max-w-sm rounded-2xl p-8 text-center"
        style={{ backgroundColor: "var(--surface-2)", border: "1px solid var(--border)", boxShadow: "var(--hairline-top), var(--shadow-md)" }}
      >
        <div className="mb-4 flex justify-center">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{
              background: "linear-gradient(135deg, var(--gold-hover), var(--gold-active))",
              boxShadow: "var(--glow-gold)",
            }}
          >
            <Building2 className="h-6 w-6" strokeWidth={1.75} style={{ color: "var(--on-gold)" }} />
          </div>
        </div>
        <h2 className="text-[14px] font-semibold" style={{ color: "var(--text-1)" }}>Página no encontrada</h2>
        <p className="mt-1.5 text-[12px]" style={{ color: "var(--text-3)" }}>
          La página que buscás no existe o fue movida.
        </p>
        <Link
          href="/dashboard"
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-[13px] font-semibold"
          style={{
            background: "linear-gradient(135deg, var(--gold-hover), var(--gold-active))",
            color: "var(--on-gold)",
            boxShadow: "var(--glow-gold)",
          }}
        >
          Ir al Dashboard
        </Link>
      </div>
    </div>
  );
}
