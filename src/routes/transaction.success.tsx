import { createFileRoute } from "@tanstack/react-router";
import {
  parseMidtransRedirectSearch,
  TransactionCallbackView,
} from "@/features/orders/components";

export const Route = createFileRoute("/transaction/success")({
  validateSearch: parseMidtransRedirectSearch,
  component: TransactionSuccessPage,
});

function TransactionSuccessPage() {
  const search = Route.useSearch();
  return <TransactionCallbackView mode="success" search={search} />;
}
