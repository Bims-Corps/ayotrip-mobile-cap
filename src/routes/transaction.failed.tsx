import { createFileRoute } from "@tanstack/react-router";
import {
  parseMidtransRedirectSearch,
  TransactionCallbackView,
} from "@/features/orders/components";

export const Route = createFileRoute("/transaction/failed")({
  validateSearch: parseMidtransRedirectSearch,
  component: TransactionFailedPage,
});

function TransactionFailedPage() {
  const search = Route.useSearch();
  return <TransactionCallbackView mode="failed" search={search} />;
}
