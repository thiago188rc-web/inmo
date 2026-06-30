"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type { Client, ClientFormData, ContactEvent, ContactEventType } from "@/types/client";
import { mockClients } from "@/lib/clients-mock-data";

interface ClientsContextValue {
  clients: Client[];
  isLoaded: boolean;
  addClient: (data: ClientFormData) => Client;
  updateClient: (id: string, data: Partial<ClientFormData>) => void;
  deleteClient: (id: string) => void;
  getClient: (id: string) => Client | undefined;
  addContactEvent: (clientId: string, type: ContactEventType, content: string) => void;
}

const ClientsContext = createContext<ClientsContextValue | null>(null);

export function ClientsProvider({ children }: { children: ReactNode }) {
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [isLoaded, setIsLoaded] = useState(false);

  // Hydrate from localStorage once on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("doup-clients");
      if (stored) setClients(JSON.parse(stored));
    } catch {
      // keep mock data
    }
    setIsLoaded(true);
  }, []);

  // Persist whenever clients change (after hydration)
  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem("doup-clients", JSON.stringify(clients));
  }, [clients, isLoaded]);

  const addClient = useCallback((data: ClientFormData): Client => {
    const now = new Date().toISOString();
    const newClient: Client = {
      ...data,
      id: crypto.randomUUID(),
      lastContact: null,
      history: [
        {
          id: crypto.randomUUID(),
          type: "nota",
          content: "Cliente creado en el sistema.",
          createdAt: now,
        },
      ],
      createdAt: now,
    };
    setClients((prev) => [newClient, ...prev]);
    return newClient;
  }, []);

  const updateClient = useCallback(
    (id: string, data: Partial<ClientFormData>) => {
      setClients((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...data } : c))
      );
    },
    []
  );

  const deleteClient = useCallback((id: string) => {
    setClients((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const getClient = useCallback(
    (id: string) => clients.find((c) => c.id === id),
    [clients]
  );

  const addContactEvent = useCallback(
    (clientId: string, type: ContactEventType, content: string) => {
      const now = new Date().toISOString();
      const event: ContactEvent = {
        id: crypto.randomUUID(),
        type,
        content,
        createdAt: now,
      };
      setClients((prev) =>
        prev.map((c) => {
          if (c.id !== clientId) return c;
          return {
            ...c,
            lastContact: now,
            history: [event, ...c.history],
          };
        })
      );
    },
    []
  );

  return (
    <ClientsContext.Provider
      value={{
        clients,
        isLoaded,
        addClient,
        updateClient,
        deleteClient,
        getClient,
        addContactEvent,
      }}
    >
      {children}
    </ClientsContext.Provider>
  );
}

export function useClients() {
  const ctx = useContext(ClientsContext);
  if (!ctx) throw new Error("useClients must be used within <ClientsProvider>");
  return ctx;
}
