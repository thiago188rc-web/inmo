"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Users, Building2, Calendar,
  Plus, Search,
} from "lucide-react";

interface NavItem {
  icon:  React.ElementType;
  label: string;
  sub?:  string;
  href:  string;
}

const NAV_ITEMS: NavItem[] = [
  { icon: LayoutDashboard, label: "Dashboard",   sub: "Resumen general",         href: "/"            },
  { icon: Users,           label: "Clientes",    sub: "Gestión de contactos",     href: "/clientes"    },
  { icon: Building2,       label: "Propiedades", sub: "Portafolio inmobiliario",  href: "/propiedades" },
  { icon: Calendar,        label: "Agenda",      sub: "Visitas y eventos",        href: "/agenda"      },
];

interface CommandPaletteProps {
  open:    boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [value, setValue] = useState("");

  useEffect(() => {
    if (!open) { setValue(""); return; }
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  function navigate(href: string) {
    router.push(href);
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[60]"
            style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)" }}
            onClick={onClose}
          />

          <div className="fixed inset-0 z-[61] flex items-start justify-center pt-[20vh] px-4">
            <motion.div
              key="palette"
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ duration: 0.18, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="w-full max-w-[540px] overflow-hidden"
              style={{
                backgroundColor: "var(--surface-2)",
                borderRadius: 14,
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-xl)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <Command shouldFilter value={value} onValueChange={setValue}>
                {/* Search input */}
                <div
                  className="flex items-center gap-3 px-4 py-3.5"
                  style={{ borderBottom: "1px solid var(--border)" }}
                >
                  <Search
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    style={{ color: "var(--text-3)" }}
                  />
                  <Command.Input
                    placeholder="Buscar o navegar…"
                    autoFocus
                    className="flex-1 bg-transparent text-[14px] outline-none placeholder:text-[var(--text-4)]"
                    style={{ color: "var(--text-1)" }}
                  />
                  <kbd
                    className="shrink-0 rounded px-1.5 text-[10px] font-mono"
                    style={{
                      border: "1px solid var(--border-strong)",
                      backgroundColor: "var(--surface-3)",
                      color: "var(--text-4)",
                    }}
                  >
                    ESC
                  </kbd>
                </div>

                <Command.List className="max-h-[340px] overflow-y-auto p-2 scrollbar-hide">
                  <Command.Empty
                    className="py-10 text-center text-[13px]"
                    style={{ color: "var(--text-3)" }}
                  >
                    Sin resultados
                  </Command.Empty>

                  {/* Navegación */}
                  <Command.Group
                    heading="Navegación"
                    className="mb-1"
                    style={
                      {
                        "--cmdk-group-heading-font-size": "10px",
                        "--cmdk-group-heading-font-weight": "600",
                        "--cmdk-group-heading-letter-spacing": "0.06em",
                        "--cmdk-group-heading-color": "var(--text-3)",
                        "--cmdk-group-heading-text-transform": "uppercase",
                        "--cmdk-group-heading-padding": "0 8px 6px",
                        "--cmdk-group-heading-font-family": "var(--font-mono)",
                      } as React.CSSProperties
                    }
                  >
                    {NAV_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Command.Item
                          key={item.href}
                          value={`${item.label} ${item.sub ?? ""}`}
                          onSelect={() => navigate(item.href)}
                          className="group flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 outline-none"
                          style={{ transition: "background-color 100ms ease" }}
                          data-selected-bg="var(--surface-3)"
                        >
                          <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                            style={{
                              backgroundColor: "var(--surface-3)",
                              border: "1px solid var(--border)",
                            }}
                          >
                            <Icon className="h-4 w-4" strokeWidth={1.75} style={{ color: "var(--gold)" }} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold" style={{ color: "var(--text-1)" }}>
                              {item.label}
                            </p>
                            {item.sub && (
                              <p className="text-[11px]" style={{ color: "var(--text-3)" }}>
                                {item.sub}
                              </p>
                            )}
                          </div>
                          <span className="text-[10px] font-mono" style={{ color: "var(--text-4)" }}>
                            Ir →
                          </span>
                        </Command.Item>
                      );
                    })}
                  </Command.Group>

                  {/* Acciones rápidas */}
                  <Command.Group
                    heading="Acciones"
                    style={
                      {
                        "--cmdk-group-heading-font-size": "10px",
                        "--cmdk-group-heading-font-weight": "600",
                        "--cmdk-group-heading-letter-spacing": "0.06em",
                        "--cmdk-group-heading-color": "var(--text-3)",
                        "--cmdk-group-heading-text-transform": "uppercase",
                        "--cmdk-group-heading-padding": "8px 8px 6px",
                        "--cmdk-group-heading-font-family": "var(--font-mono)",
                      } as React.CSSProperties
                    }
                  >
                    {[
                      { label: "Nueva propiedad",  sub: "Agregar al portafolio", href: "/propiedades", icon: Building2 },
                      { label: "Nuevo evento",     sub: "Agendar visita o reunión", href: "/agenda", icon: Calendar  },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <Command.Item
                          key={item.label}
                          value={item.label}
                          onSelect={() => navigate(item.href)}
                          className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 outline-none"
                          style={{ transition: "background-color 100ms ease" }}
                        >
                          <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                            style={{
                              backgroundColor: "var(--gold-soft)",
                              border: "1px solid var(--gold-line)",
                            }}
                          >
                            <Plus className="h-4 w-4" strokeWidth={2} style={{ color: "var(--gold)" }} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold" style={{ color: "var(--text-1)" }}>
                              {item.label}
                            </p>
                            <p className="text-[11px]" style={{ color: "var(--text-3)" }}>
                              {item.sub}
                            </p>
                          </div>
                        </Command.Item>
                      );
                    })}
                  </Command.Group>
                </Command.List>

                {/* Footer hint */}
                <div
                  className="flex items-center gap-3 px-4 py-2.5"
                  style={{ borderTop: "1px solid var(--border)", backgroundColor: "var(--surface-1)" }}
                >
                  {[
                    { key: "↑↓", label: "navegar" },
                    { key: "↵",  label: "abrir"   },
                    { key: "ESC", label: "cerrar"  },
                  ].map(({ key, label }) => (
                    <span key={key} className="flex items-center gap-1 text-[10px]" style={{ color: "var(--text-4)" }}>
                      <kbd
                        className="rounded px-1 font-mono"
                        style={{ border: "1px solid var(--border-strong)", backgroundColor: "var(--surface-3)", color: "var(--text-3)" }}
                      >
                        {key}
                      </kbd>
                      {label}
                    </span>
                  ))}
                </div>
              </Command>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
