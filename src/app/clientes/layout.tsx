import { AppShell } from "@/components/layout/app-shell";
import { ClientsProvider } from "@/contexts/clients-context";

export default function ClientesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell>
      <ClientsProvider>{children}</ClientsProvider>
    </AppShell>
  );
}
