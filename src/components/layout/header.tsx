"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Bell, Search } from "lucide-react";
import { currentUser, getGreeting } from "@/lib/mock-data";
import { CommandPalette } from "./command-palette";

export function Header() {
  const [greeting,       setGreeting]       = useState("Buenos días");
  const [paletteOpen,    setPaletteOpen]    = useState(false);

  useEffect(() => {
    setGreeting(getGreeting(new Date().getHours()));
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      <header
        className="sticky top-0 z-40 flex h-14 items-center justify-between px-6"
        style={{
          backgroundColor: "color-mix(in srgb, var(--canvas) 88%, transparent)",
          backdropFilter: "blur(12px) saturate(180%)",
          WebkitBackdropFilter: "blur(12px) saturate(180%)",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        {/* Left: greeting */}
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <h1
            className="text-[15px] font-semibold"
            style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}
          >
            {greeting},{" "}
            <span style={{ color: "var(--gold)" }}>{currentUser.name}</span>
          </h1>
          <p className="text-[12px]" style={{ color: "var(--text-3)" }}>
            Hoy tenés{" "}
            <span className="font-medium" style={{ color: "var(--gold)" }}>
              3 visitas programadas
            </span>{" "}
            y{" "}
            <span className="font-medium" style={{ color: "var(--text-2)" }}>
              8 seguimientos pendientes
            </span>
          </p>
        </motion.div>

        {/* Right: actions */}
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08, ease: "easeOut" }}
          className="flex items-center gap-2"
        >
          {/* ⌘K Search trigger */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setPaletteOpen(true)}
            className="flex h-8 items-center gap-2 rounded-lg px-3 text-[13px] font-medium"
            style={{
              backgroundColor: "var(--surface-3)",
              border: "1px solid var(--border)",
              color: "var(--text-3)",
              transition: "background-color 120ms ease, border-color 120ms ease",
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.backgroundColor = "var(--surface-4)";
              el.style.borderColor = "var(--border-strong)";
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.backgroundColor = "var(--surface-3)";
              el.style.borderColor = "var(--border)";
            }}
          >
            <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">Buscar...</span>
            <kbd
              className="hidden rounded px-1 text-[10px] font-mono sm:inline"
              style={{
                border: "1px solid var(--border-strong)",
                backgroundColor: "var(--surface-2)",
                color: "var(--text-4)",
              }}
            >
              ⌘K
            </kbd>
          </motion.button>

          {/* Notifications */}
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.93 }}
            className="relative flex h-8 w-8 items-center justify-center rounded-lg"
            style={{
              backgroundColor: "var(--surface-3)",
              border: "1px solid var(--border)",
              transition: "background-color 120ms ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-4)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-3)";
            }}
            aria-label="Notificaciones"
          >
            <Bell className="h-4 w-4" strokeWidth={1.75} style={{ color: "var(--text-2)" }} />
            <span
              className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: "var(--gold)" }}
            />
          </motion.button>

          {/* Avatar */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-semibold"
            style={{
              background: "linear-gradient(135deg, var(--gold-hover), var(--gold-active))",
              color: "var(--on-gold)",
              boxShadow: "0 1px 4px rgba(0,0,0,0.2), 0 0 0 1.5px var(--gold-line)",
            }}
            aria-label="Perfil"
          >
            AG
          </motion.button>
        </motion.div>
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
