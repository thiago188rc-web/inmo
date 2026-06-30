"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { mockAgendaEvents } from "@/lib/agenda-mock-data";
import type { AgendaEvent, AgendaEventFormData } from "@/types/agenda";

interface AgendaContextValue {
  events: AgendaEvent[];
  isLoaded: boolean;
  addEvent: (data: AgendaEventFormData) => AgendaEvent;
  updateEvent: (id: string, data: Partial<AgendaEventFormData>) => void;
  deleteEvent: (id: string) => void;
  getEvent: (id: string) => AgendaEvent | undefined;
}

const AgendaContext = createContext<AgendaContextValue | null>(null);

export function AgendaProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<AgendaEvent[]>(mockAgendaEvents);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("doup-agenda");
      if (stored) setEvents(JSON.parse(stored));
    } catch {
      // malformed JSON — use mock data
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem("doup-agenda", JSON.stringify(events));
    } catch {
      // storage full
    }
  }, [events, isLoaded]);

  function addEvent(data: AgendaEventFormData): AgendaEvent {
    const event: AgendaEvent = {
      ...data,
      id: `ev-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setEvents((prev) => [event, ...prev]);
    return event;
  }

  function updateEvent(id: string, data: Partial<AgendaEventFormData>) {
    setEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...data } : e))
    );
  }

  function deleteEvent(id: string) {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }

  function getEvent(id: string) {
    return events.find((e) => e.id === id);
  }

  return (
    <AgendaContext.Provider
      value={{ events, isLoaded, addEvent, updateEvent, deleteEvent, getEvent }}
    >
      {children}
    </AgendaContext.Provider>
  );
}

export function useAgenda() {
  const ctx = useContext(AgendaContext);
  if (!ctx) throw new Error("useAgenda must be used within AgendaProvider");
  return ctx;
}
