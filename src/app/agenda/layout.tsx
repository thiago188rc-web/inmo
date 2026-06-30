import { AppShell } from "@/components/layout/app-shell";
import { AgendaProvider } from "@/contexts/agenda-context";
import { PropertiesProvider } from "@/contexts/properties-context";

export default function AgendaLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      <AgendaProvider>
        <PropertiesProvider>{children}</PropertiesProvider>
      </AgendaProvider>
    </AppShell>
  );
}
