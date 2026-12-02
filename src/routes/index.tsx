import { createFileRoute } from "@tanstack/react-router";
import { EventExploreView } from "@/features/events/components";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return <EventExploreView />;
}
