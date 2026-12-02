import { createFileRoute } from "@tanstack/react-router";
import { OrderDetailView } from "@/features/orders/components";
import { requireAuthBeforeLoad } from "@/utils/authGuard";

export const Route = createFileRoute("/orders/$orderId")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { autoCheckout?: boolean } => ({
    autoCheckout:
      search.autoCheckout === true || search.autoCheckout === "true"
        ? true
        : undefined,
  }),
  beforeLoad: requireAuthBeforeLoad,
  component: OrderDetailPage,
});

function OrderDetailPage() {
  const { orderId } = Route.useParams();
  const { autoCheckout } = Route.useSearch();
  return <OrderDetailView orderId={orderId} autoCheckout={autoCheckout} />;
}
