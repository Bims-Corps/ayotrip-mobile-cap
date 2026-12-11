import { createFileRoute } from "@tanstack/react-router";
import { DestinationDetailView } from "@/features/destinations/components";

export const Route = createFileRoute("/destinations/$destinationId")({
  component: DestinationDetailPage,
});

function DestinationDetailPage() {
  const { destinationId } = Route.useParams();
  return <DestinationDetailView destinationId={destinationId} />;
}
