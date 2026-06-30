import { AppShell } from "@/components/layout/app-shell";
import { SeguimientoProvider } from "@/contexts/seguimiento-context";

export default function SeguimientosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell>
      <SeguimientoProvider>{children}</SeguimientoProvider>
    </AppShell>
  );
}
