import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  DepartureCatalogView,
  parseDepartureSearchParams,
} from "@/features/events/components";

export const Route = createFileRoute("/events/")({
  validateSearch: parseDepartureSearchParams,
  component: PublicEventsPage,
});

function PublicEventsPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  return (
    <DepartureCatalogView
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
