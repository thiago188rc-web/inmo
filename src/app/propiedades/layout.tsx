import { AppShell } from "@/components/layout/app-shell";
import { PropertiesProvider } from "@/contexts/properties-context";

export default function PropiedadesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell>
      <PropertiesProvider>{children}</PropertiesProvider>
    </AppShell>
  );
}
