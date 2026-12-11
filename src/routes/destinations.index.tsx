import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { DestinationListView } from "@/features/destinations/components";

interface DestinationsSearch {
  search?: string;
}

export const Route = createFileRoute("/destinations/")({
  validateSearch: (raw: Record<string, unknown>): DestinationsSearch => ({
    ...(typeof raw.search === "string" && raw.search.trim()
      ? { search: raw.search.trim() }
      : {}),
  }),
  component: PublicDestinationsPage,
});

function PublicDestinationsPage() {
  const { search } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  return (
    <DestinationListView
      searchQuery={search ?? ""}
      onUpdateSearch={(nextSearch) =>
        navigate({
          search: nextSearch ? { search: nextSearch } : {},
          replace: true,
        })
      }
    />
  );
}
