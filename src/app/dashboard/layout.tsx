import { AppShell } from "@/components/layout/app-shell";
import { AgendaProvider } from "@/contexts/agenda-context";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell>
      <AgendaProvider>{children}</AgendaProvider>
    </AppShell>
  );
}
