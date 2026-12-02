import { createFileRoute } from "@tanstack/react-router";
import { OrderListView } from "@/features/orders/components";
import { requireAuthBeforeLoad } from "@/utils/authGuard";

export const Route = createFileRoute("/bookings")({
  beforeLoad: requireAuthBeforeLoad,
  component: BookingsPage,
});

function BookingsPage() {
  return <OrderListView />;
}
