"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { mockSeguimientos } from "@/lib/seguimiento-mock-data";
import type { Seguimiento, SeguimientoUpdateData } from "@/types/seguimiento";

interface SeguimientoContextValue {
  seguimientos: Seguimiento[];
  isLoaded: boolean;
  updateSeguimiento: (id: string, data: SeguimientoUpdateData) => void;
  marcarRealizado: (id: string) => void;
  reprogramar: (id: string, newDate: string) => void;
  registrarLlamada: (id: string, note: string, date: string) => void;
}

const SeguimientoContext = createContext<SeguimientoContextValue | null>(null);

function todayYMD(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function SeguimientoProvider({ children }: { children: ReactNode }) {
  const [seguimientos, setSeguimientos] = useState<Seguimiento[]>(mockSeguimientos);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("doup-seguimientos");
      if (stored) setSeguimientos(JSON.parse(stored));
    } catch {
      // malformed JSON — use mock data
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem("doup-seguimientos", JSON.stringify(seguimientos));
    } catch {
      // storage full
    }
  }, [seguimientos, isLoaded]);

  function updateSeguimiento(id: string, data: SeguimientoUpdateData) {
    setSeguimientos((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...data } : s))
    );
  }

  function marcarRealizado(id: string) {
    const today = todayYMD();
    setSeguimientos((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: "realizado", lastContactDate: today } : s
      )
    );
  }

  function reprogramar(id: string, newDate: string) {
    setSeguimientos((prev) =>
      prev.map((s) => (s.id === id ? { ...s, nextFollowUpDate: newDate } : s))
    );
  }

  function registrarLlamada(id: string, note: string, date: string) {
    setSeguimientos((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, lastContactNote: note || s.lastContactNote, lastContactDate: date }
          : s
      )
    );
  }

  return (
    <SeguimientoContext.Provider
      value={{
        seguimientos,
        isLoaded,
        updateSeguimiento,
        marcarRealizado,
        reprogramar,
        registrarLlamada,
      }}
    >
      {children}
    </SeguimientoContext.Provider>
  );
}

export function useSeguimientos() {
  const ctx = useContext(SeguimientoContext);
  if (!ctx) throw new Error("useSeguimientos must be used within SeguimientoProvider");
  return ctx;
}
