import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Ban,
  CalendarDays,
  Mail,
  Package,
  Phone,
  QrCode,
  Receipt,
  RefreshCw,
  User,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatUrlServer, getInitials } from "@/utils/helper";
import {
  useOrderDetail,
  useTransactionCancel,
  useTransactionDetail,
  useTransactionResync,
} from "@/features/orders/hooks/order.hook";
import {
  OrderStatusBadge,
  formatDateRange,
  formatDateTime,
  formatPaymentMethodLabel,
  formatRupiah,
} from "@/features/orders/components/OrderStatusBadge";
import { OrderTrackingTimeline } from "@/features/orders/components/OrderTrackingTimeline";
import { CheckoutPaymentCard } from "@/features/orders/components/CheckoutPaymentCard";
import { CancelOrderDialog } from "@/features/orders/components/CancelOrderDialog";

interface OrderDetailViewProps {
  orderId: string;
  autoCheckout?: boolean;
}

export function OrderDetailView({
  orderId,
  autoCheckout = false,
}: OrderDetailViewProps) {
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [resyncingTxId, setResyncingTxId] = useState<string | null>(null);
  const [cancellingTxId, setCancellingTxId] = useState<string | null>(null);

  const {
    data: orderResponse,
    isLoading,
    isError,
    refetch,
  } = useOrderDetail(orderId, {
    refetchInterval: (query: unknown) => {
      const q = query as { state?: { data?: { data?: { status?: string } } } };
      return q?.state?.data?.data?.status === "PENDING" ? 8000 : false;
    },
  });

  const order = orderResponse?.data;
  const latestTransaction =
    order?.transactions?.find((t) => t.isActive) || order?.transactions?.[0];

  const { data: txDetailResponse } = useTransactionDetail(
    latestTransaction?.id,
    {
      enabled: Boolean(latestTransaction?.id),
    },
  );

  const resyncMutation = useTransactionResync(orderId);
  const cancelTxMutation = useTransactionCancel(orderId);

  const handleResyncTx = async (txId: string) => {
    setResyncingTxId(txId);
    try {
      await resyncMutation.mutateAsync(txId);
    } finally {
      setResyncingTxId(null);
    }
  };

  const handleCancelTx = async (txId: string) => {
    setCancellingTxId(txId);
    try {
      await cancelTxMutation.mutateAsync({ transactionId: txId });
    } finally {
      setCancellingTxId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 space-y-4 bg-[#F7F9FC]">
        <Skeleton className="h-10 w-2/3 rounded-xl bg-[#E7ECF0]" />
        <Skeleton className="h-44 w-full rounded-2xl bg-[#E7ECF0]" />
        <Skeleton className="h-36 w-full rounded-2xl bg-[#E7ECF0]" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="p-6 text-center space-y-4 bg-[#F7F9FC]">
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-[#D9534F]">
          <p className="font-bold text-sm">Gagal memuat detail pesanan</p>
          <p className="text-xs mt-1">
            Pastikan Anda login dengan akun pemilik pesanan ini.
          </p>
        </div>
        <div className="flex justify-center gap-2">
          <Button
            size="sm"
            onClick={() => refetch()}
            className="bg-[#123B5D] text-white rounded-xl text-xs"
          >
            Muat Ulang
          </Button>
          <Link to="/bookings">
            <Button
              size="sm"
              variant="outline"
              className="rounded-xl text-xs border-[#E7ECF0]"
            >
              Ke Daftar Pesanan
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isPending = order.status === "PENDING";
  const isPaid = order.status === "PAID";
  const transactionLogs = txDetailResponse?.data?.transactionLogs || [];

  return (
    <div className="p-4 space-y-4 pb-24 bg-[#F7F9FC]">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            to="/bookings"
            className="h-9 w-9 rounded-full bg-white border border-[#E7ECF0] flex items-center justify-center text-[#172B3A] shadow-xs shrink-0"
            aria-label="Kembali ke pesanan"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-sm font-extrabold text-[#172B3A] truncate">
              Order #{order.orderNumber}
            </h1>
            <p className="text-[10px] font-mono text-[#7B8794] truncate">
              {order.id}
            </p>
          </div>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* E-Ticket CTA when PAID */}
      {isPaid && (
        <Link
          to="/orders/$orderId/ticket"
          params={{ orderId: order.id }}
          className="block"
        >
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#123B5D] to-[#2878A5] text-white shadow-md flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs font-extrabold flex items-center gap-1.5">
                <QrCode className="w-4 h-4 text-[#F4A340]" />
                E-Ticket Resmi Anda Siap!
              </p>
              <p className="text-[11px] text-white/80">
                Ketuk untuk menampilkan QR Code tiket perjalanan.
              </p>
            </div>
            <span className="px-3 py-1.5 rounded-xl bg-[#F4A340] text-slate-950 font-extrabold text-xs shrink-0">
              Buka Tiket
            </span>
          </div>
        </Link>
      )}

      {/* Online Payment Checkout Card when PENDING */}
      {isPending && (
        <CheckoutPaymentCard order={order} autoCheckout={autoCheckout} />
      )}

      {/* Order Tracking Timeline */}
      <OrderTrackingTimeline
        order={order}
        transactionLogs={transactionLogs}
      />

      {/* Buyer Info */}
      {order.account && (
        <Card className="bg-white border-[#E7ECF0] rounded-2xl shadow-sm">
          <CardHeader className="pb-2 px-4 pt-4">
            <CardTitle className="text-xs font-extrabold uppercase tracking-wider text-[#123B5D] flex items-center gap-1.5">
              <User className="w-4 h-4 text-[#2878A5]" />
              Informasi Pemesan
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 text-xs flex items-center gap-3">
            <Avatar className="h-10 w-10 border border-[#E7ECF0] shrink-0">
              {order.account.profile?.avatarUrl && (
                <AvatarImage
                  src={formatUrlServer(order.account.profile.avatarUrl)}
                  alt={
                    order.account.profile?.displayName || order.account.username
                  }
                />
              )}
              <AvatarFallback className="bg-[#EBF3F8] text-[#123B5D] font-bold text-xs">
                {getInitials(
                  order.account.profile?.displayName || order.account.username,
                )}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 space-y-0.5">
              <p className="font-bold text-[#172B3A] truncate">
                {order.account.profile?.displayName || order.account.username}
              </p>
              <p className="text-[11px] text-[#7B8794] flex items-center gap-1 truncate">
                <Mail className="w-3 h-3 text-[#2878A5] shrink-0" />
                <span className="truncate">{order.account.email}</span>
              </p>
              {order.account.phoneNumber && (
                <p className="text-[11px] text-[#7B8794] flex items-center gap-1 truncate">
                  <Phone className="w-3 h-3 text-[#2E9D70] shrink-0" />
                  <span>{order.account.phoneNumber}</span>
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Order Items & Addons */}
      <Card className="bg-white border-[#E7ECF0] rounded-2xl shadow-sm">
        <CardHeader className="pb-2 px-4 pt-4">
          <CardTitle className="text-xs font-extrabold uppercase tracking-wider text-[#123B5D] flex items-center gap-1.5">
            <Package className="w-4 h-4 text-[#2878A5]" />
            Rincian Item Pesanan ({order.orderItems?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 divide-y divide-[#E7ECF0] text-xs">
          {order.orderItems && order.orderItems.length > 0 ? (
            order.orderItems.map((item) => (
              <div key={item.id} className="py-3 first:pt-1 last:pb-0 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-[#172B3A]">
                        {item.eventName || item.orderName}
                      </span>
                      <Badge
                        variant="outline"
                        className="text-[9px] border-[#E7ECF0] text-[#7B8794]"
                      >
                        {item.type}
                      </Badge>
                    </div>
                    {item.addon?.name && (
                      <p className="text-[11px] font-semibold text-[#2878A5]">
                        Addon: {item.addon.name}
                      </p>
                    )}
                    {item.providerName && (
                      <p className="text-[11px] text-[#7B8794]">
                        Oleh: {item.providerName}
                      </p>
                    )}
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-[#7B8794] block">
                      {item.quantity}x {formatRupiah(item.unitPrice)}
                    </span>
                    <span className="font-extrabold text-[#123B5D]">
                      {formatRupiah(item.totalPrice)}
                    </span>
                  </div>
                </div>

                {(item.eventDeparture?.startDate || item.eventStartDate) && (
                  <p className="text-[11px] text-[#7B8794] flex items-center gap-1">
                    <CalendarDays className="w-3.5 h-3.5 text-[#2878A5]" />
                    {formatDateRange(
                      item.eventDeparture?.startDate || item.eventStartDate,
                      item.eventDeparture?.endDate || item.eventEndDate,
                    )}
                    {item.eventDeparture?.duration
                      ? ` (${item.eventDeparture.duration} Hari)`
                      : ""}
                  </p>
                )}

                {item.message && (
                  <p className="text-[11px] italic text-[#7B8794] bg-[#F7F9FC] p-2 rounded-lg border border-[#E7ECF0]">
                    Catatan: "{item.message}"
                  </p>
                )}
              </div>
            ))
          ) : (
            <p className="py-3 text-center text-[#7B8794]">
              Tidak ada rincian item.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Billing Summary */}
      <Card className="bg-white border-[#E7ECF0] rounded-2xl shadow-sm">
        <CardHeader className="pb-2 px-4 pt-4">
          <CardTitle className="text-xs font-extrabold uppercase tracking-wider text-[#123B5D] flex items-center gap-1.5">
            <Receipt className="w-4 h-4 text-[#2878A5]" />
            Ringkasan Pembayaran
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-2 text-xs">
          <div className="flex justify-between text-[#7B8794]">
            <span>Subtotal</span>
            <span className="font-medium text-[#172B3A]">
              {formatRupiah(order.subTotal)}
            </span>
          </div>
          {parseFloat(order.discountAmount || "0") > 0 && (
            <div className="flex justify-between text-[#2E9D70]">
              <span>Diskon</span>
              <span className="font-semibold">
                -{formatRupiah(order.discountAmount)}
              </span>
            </div>
          )}
          {parseFloat(order.taxAmount || "0") > 0 && (
            <div className="flex justify-between text-[#7B8794]">
              <span>Pajak & Biaya Layanan</span>
              <span className="font-medium text-[#172B3A]">
                +{formatRupiah(order.taxAmount)}
              </span>
            </div>
          )}
          <div className="pt-2 border-t border-[#E7ECF0] flex justify-between items-center text-sm font-black text-[#123B5D]">
            <span>Total Tagihan</span>
            <span>{formatRupiah(order.totalAmount)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      {order.transactions && order.transactions.length > 0 && (
        <Card className="bg-white border-[#E7ECF0] rounded-2xl shadow-sm">
          <CardHeader className="pb-2 px-4 pt-4">
            <CardTitle className="text-xs font-extrabold uppercase tracking-wider text-[#123B5D]">
              Riwayat Transaksi ({order.transactions.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 divide-y divide-[#E7ECF0] text-xs">
            {order.transactions.map((trx) => {
              const isTxPending =
                trx.status === "PENDING" || trx.status === "INITIATED";

              return (
                <div
                  key={trx.id}
                  className="py-3 first:pt-1 last:pb-0 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#172B3A]">
                      {formatPaymentMethodLabel(trx.paymentMethod)}
                    </span>
                    <OrderStatusBadge status={trx.status} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#7B8794]">
                    <span>Nominal: {formatRupiah(trx.amount)}</span>
                    <span>{formatDateTime(trx.initiatedAt)}</span>
                  </div>
                  <div className="pt-1 flex flex-wrap items-center justify-end gap-1.5">
                    {isTxPending && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={cancelTxMutation.isPending}
                        onClick={() => handleCancelTx(trx.id)}
                        className="h-7 px-2.5 text-[10px] rounded-lg border-rose-200 text-[#D9534F] hover:bg-rose-50"
                      >
                        <Ban className="w-3 h-3 mr-1" />
                        {cancelTxMutation.isPending && cancellingTxId === trx.id
                          ? "Membatalkan..."
                          : "Batalkan Metode Bayar"}
                      </Button>
                    )}
                    {trx.status !== "REFUNDED" && trx.status !== "CANCELLED" && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={resyncMutation.isPending}
                        onClick={() => handleResyncTx(trx.id)}
                        className="h-7 px-2.5 text-[10px] rounded-lg border-[#E7ECF0] text-[#123B5D]"
                      >
                        <RefreshCw
                          className={`w-3 h-3 mr-1 ${
                            resyncMutation.isPending && resyncingTxId === trx.id
                              ? "animate-spin"
                              : ""
                          }`}
                        />
                        Re-sync Status
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Cancel Button for PENDING orders */}
      {isPending && (
        <Button
          type="button"
          variant="outline"
          onClick={() => setCancelDialogOpen(true)}
          className="w-full h-11 rounded-xl border-rose-200 text-[#D9534F] hover:bg-rose-50 text-xs font-bold gap-1.5"
        >
          <Ban className="w-4 h-4" />
          Batalkan Pesanan
        </Button>
      )}

      <CancelOrderDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        orderId={order.id}
        orderNumber={order.orderNumber}
      />
    </div>
  );
}
