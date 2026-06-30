"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type { Property, PropertyFormData } from "@/types/property";
import { mockProperties } from "@/lib/properties-mock-data";

interface PropertiesContextValue {
  properties: Property[];
  isLoaded: boolean;
  addProperty: (data: PropertyFormData) => Property;
  updateProperty: (id: string, data: Partial<PropertyFormData>) => void;
  deleteProperty: (id: string) => void;
  getProperty: (id: string) => Property | undefined;
}

const PropertiesContext = createContext<PropertiesContextValue | null>(null);

export function PropertiesProvider({ children }: { children: ReactNode }) {
  const [properties, setProperties] = useState<Property[]>(mockProperties);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("doup-properties");
      if (stored) setProperties(JSON.parse(stored));
    } catch {
      // keep mock data on parse error
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem("doup-properties", JSON.stringify(properties));
    } catch (e) {
      // Silently ignore quota exceeded (images are large)
      console.warn("localStorage quota exceeded — images may not persist.", e);
    }
  }, [properties, isLoaded]);

  const addProperty = useCallback((data: PropertyFormData): Property => {
    const newProp: Property = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setProperties((prev) => [newProp, ...prev]);
    return newProp;
  }, []);

  const updateProperty = useCallback(
    (id: string, data: Partial<PropertyFormData>) => {
      setProperties((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...data } : p))
      );
    },
    []
  );

  const deleteProperty = useCallback((id: string) => {
    setProperties((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const getProperty = useCallback(
    (id: string) => properties.find((p) => p.id === id),
    [properties]
  );

  return (
    <PropertiesContext.Provider
      value={{
        properties,
        isLoaded,
        addProperty,
        updateProperty,
        deleteProperty,
        getProperty,
      }}
    >
      {children}
    </PropertiesContext.Provider>
  );
}

export function useProperties() {
  const ctx = useContext(PropertiesContext);
  if (!ctx) throw new Error("useProperties must be used within <PropertiesProvider>");
  return ctx;
}
