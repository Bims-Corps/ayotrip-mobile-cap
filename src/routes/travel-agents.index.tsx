import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  parseTravelAgentSearchParams,
  TravelAgentListView,
} from "@/features/providers/components";

export const Route = createFileRoute("/travel-agents/")({
  validateSearch: parseTravelAgentSearchParams,
  component: PublicTravelAgentsPage,
});

function PublicTravelAgentsPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  return (
    <TravelAgentListView
      searchParams={search}
      onUpdateSearch={(next) =>
        navigate({
          search: next,
          replace: true,
        })
      }
    />
  );
}
