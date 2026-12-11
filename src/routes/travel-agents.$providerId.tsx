import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  parseTravelAgentDetailSearchParams,
  TravelAgentDetailView,
} from "@/features/providers/components";

export const Route = createFileRoute("/travel-agents/$providerId")({
  validateSearch: parseTravelAgentDetailSearchParams,
  component: PublicTravelAgentDetailPage,
});

function PublicTravelAgentDetailPage() {
  const { providerId } = Route.useParams();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  return (
    <TravelAgentDetailView
      providerId={providerId}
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
