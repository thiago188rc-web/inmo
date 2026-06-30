import { EventDetail } from "@/components/agenda/event-detail";

export default async function AgendaEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EventDetail id={id} />;
}
