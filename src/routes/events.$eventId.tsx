import { createFileRoute } from "@tanstack/react-router";
import { EventDetailView } from "@/features/events/components";

export const Route = createFileRoute("/events/$eventId")({
  component: EventDetailPage,
});

function EventDetailPage() {
  const { eventId } = Route.useParams();
  return <EventDetailView eventId={eventId} />;
}
