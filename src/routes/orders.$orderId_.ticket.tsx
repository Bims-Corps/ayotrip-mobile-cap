import { createFileRoute } from "@tanstack/react-router";
import { ETicketView } from "@/features/orders/components";
import { requireAuthBeforeLoad } from "@/utils/authGuard";

export const Route = createFileRoute("/orders/$orderId_/ticket")({
  beforeLoad: requireAuthBeforeLoad,
  component: OrderETicketPage,
});

function OrderETicketPage() {
  const { orderId } = Route.useParams();
  return <ETicketView orderId={orderId} />;
}
