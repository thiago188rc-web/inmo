export type PropertyType =
  | "casa"
  | "departamento"
  | "local"
  | "terreno"
  | "oficina";

export type PropertyOperation = "venta" | "alquiler";

export type PropertyStatus =
  | "disponible"
  | "reservada"
  | "vendida"
  | "alquilada";

export type PropertyCurrency = "USD" | "ARS";

export interface Property {
  id: string;
  title: string;
  type: PropertyType;
  operation: PropertyOperation;
  price: string;
  currency: PropertyCurrency;
  address: string;
  zone: string;
  rooms: number | null;       // ambientes
  bedrooms: number | null;    // dormitorios
  bathrooms: number | null;   // baños
  sqm: number | null;         // metros cuadrados
  status: PropertyStatus;
  description: string;
  images: string[];            // URLs (mock) or base64 (uploaded)
  advisor: string;
  createdAt: string;           // ISO
}

export type PropertyFormData = Omit<Property, "id" | "createdAt">;
