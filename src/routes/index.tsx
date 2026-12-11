import { createFileRoute } from "@tanstack/react-router";
import { LandingHomeView } from "@/features/events/components";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return <LandingHomeView />;
}
