import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Home,
  Loader2,
  Receipt,
  RefreshCw,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  useTransactionDetail,
  useTransactionResync,
} from "@/features/orders/hooks/order.hook";
import {
  OrderStatusBadge,
  formatDateTime,
  formatPaymentMethodLabel,
  formatRupiah,
} from "@/features/orders/components/OrderStatusBadge";

export interface MidtransRedirectSearchParams {
  order_id?: string;
  status_code?: string;
  transaction_status?: string;
  fraud_status?: string;
}

export function parseMidtransRedirectSearch(
  raw: Record<string, unknown>,
): MidtransRedirectSearchParams {
  const result: MidtransRedirectSearchParams = {};
  if (typeof raw.order_id === "string" && raw.order_id.trim()) {
    result.order_id = raw.order_id.trim();
  }
  if (typeof raw.status_code === "string" && raw.status_code.trim()) {
    result.status_code = raw.status_code.trim();
  }
  if (
    typeof raw.transaction_status === "string" &&
    raw.transaction_status.trim()
  ) {
    result.transaction_status = raw.transaction_status.trim();
  }
  if (typeof raw.fraud_status === "string" && raw.fraud_status.trim()) {
    result.fraud_status = raw.fraud_status.trim();
  }
  return result;
}

interface TransactionCallbackViewProps {
  mode: "success" | "failed";
  search: MidtransRedirectSearchParams;
}

export function TransactionCallbackView({
  mode,
  search,
}: TransactionCallbackViewProps) {
  const transactionId = search.order_id || "";

  const {
    data: txRes,
    isLoading: isTxLoading,
    refetch: refetchTx,
  } = useTransactionDetail(transactionId, {
    enabled: Boolean(transactionId),
    retry: false,
  });

  const transaction = txRes?.data;
  const order = transaction?.order;
  const resyncMutation = useTransactionResync(transaction?.orderId);

  const normalizedTxStatus = (
    transaction?.status ||
    search.transaction_status ||
    ""
  ).toUpperCase();

  const isFailedStatus =
    mode === "failed" ||
    [
      "FAILED",
      "CANCELLED",
      "EXPIRED",
      "DENY",
      "CANCEL",
      "EXPIRE",
      "FAILURE",
    ].includes(normalizedTxStatus);

  const isPendingStatus =
    !isFailedStatus && ["PENDING", "INITIATED"].includes(normalizedTxStatus);

  const isSuccessStatus = !isFailedStatus && !isPendingStatus;

  const badgeStatus = transaction?.status
    ? transaction.status
    : isFailedStatus
      ? normalizedTxStatus === "EXPIRED" || normalizedTxStatus === "EXPIRE"
        ? "EXPIRED"
        : "FAILED"
      : isPendingStatus
        ? "PENDING"
        : "PAID";

  const statusConfig = isSuccessStatus
    ? {
        icon: CheckCircle2,
        iconBg: "bg-emerald-50 border-[#2E9D70]/30 text-[#2E9D70]",
        accentBar: "from-[#2E9D70] via-[#2878A5] to-[#123B5D]",
        title: "Pembayaran Berhasil!",
        subtitle:
          "Terima kasih! Transaksi Anda telah kami terima dan tiket perjalanan Anda siap diproses.",
      }
    : isPendingStatus
      ? {
          icon: Clock,
          iconBg: "bg-amber-50 border-[#F4A340]/40 text-[#F4A340]",
          accentBar: "from-[#F4A340] to-amber-500",
          title: "Menunggu Konfirmasi Pembayaran",
          subtitle:
            "Pembayaran Anda masih dalam proses. Ketuk cek ulang status bila Anda sudah menyelesaikan transfer.",
        }
      : {
          icon: XCircle,
          iconBg: "bg-rose-50 border-[#D9534F]/30 text-[#D9534F]",
          accentBar: "from-[#D9534F] to-rose-600",
          title: "Pembayaran Belum Berhasil",
          subtitle:
            "Transaksi dibatalkan, ditolak, atau kedaluwarsa. Anda dapat mencoba ulang pembayaran dari detail pesanan.",
        };

  const StatusIcon = statusConfig.icon;
  const displayOrderNumber = order?.orderNumber || search.order_id;
  const displayAmount = transaction?.amount ?? order?.totalAmount;

  const handleResync = async () => {
    if (!transactionId) return;
    await resyncMutation.mutateAsync(transactionId).catch(() => {});
    await refetchTx();
  };

  return (
    <div className="p-4 py-6 bg-[#F7F9FC] min-h-[82vh]">
      <Card className="bg-white border-[#E7ECF0] rounded-3xl shadow-sm overflow-hidden p-0">
        <div className={`h-2 w-full bg-gradient-to-r ${statusConfig.accentBar}`} />

        <CardHeader className="px-5 pt-6 pb-3 flex flex-col items-center text-center space-y-3">
          <div
            className={`h-14 w-14 rounded-2xl border flex items-center justify-center ${statusConfig.iconBg}`}
          >
            <StatusIcon className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-center">
              <OrderStatusBadge status={badgeStatus} />
            </div>
            <h1 className="text-lg font-black text-[#172B3A]">
              {statusConfig.title}
            </h1>
            <p className="text-xs text-[#7B8794] leading-relaxed max-w-xs mx-auto">
              {statusConfig.subtitle}
            </p>
          </div>
        </CardHeader>

        <CardContent className="px-5 py-3 space-y-3 text-xs">
          {isTxLoading ? (
            <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-[#E7ECF0] flex items-center justify-center gap-2 text-[#7B8794]">
              <Loader2 className="w-4 h-4 animate-spin text-[#123B5D]" />
              <span>Memuat detail transaksi...</span>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-[#E7ECF0] space-y-2.5">
              {displayOrderNumber && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#7B8794] flex items-center gap-1.5">
                    <Receipt className="w-3.5 h-3.5 text-[#2878A5]" />
                    Nomor Referensi
                  </span>
                  <span className="font-bold text-[#172B3A] font-mono text-[11px] truncate max-w-[170px]">
                    #{displayOrderNumber}
                  </span>
                </div>
              )}

              {displayAmount && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#7B8794] flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-[#2878A5]" />
                    Total Transaksi
                  </span>
                  <span className="font-black text-[#123B5D]">
                    {formatRupiah(displayAmount)}
                  </span>
                </div>
              )}

              {transaction?.paymentMethod && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#7B8794]">Metode Bayar</span>
                  <span className="font-bold text-[#172B3A]">
                    {formatPaymentMethodLabel(transaction.paymentMethod)}
                  </span>
                </div>
              )}

              {(transaction?.paidAt || transaction?.initiatedAt) && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#7B8794] flex items-center gap-1.5">
                    <CalendarDays className="w-3.5 h-3.5 text-[#2878A5]" />
                    Waktu
                  </span>
                  <span className="font-medium text-[#172B3A]">
                    {formatDateTime(
                      transaction.paidAt || transaction.initiatedAt,
                    )}
                  </span>
                </div>
              )}

              {!transaction && search.transaction_status && (
                <div className="flex items-start gap-2 pt-1 text-[11px] text-[#7B8794]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#2878A5]" />
                  <span>
                    Status gateway: <strong>{search.transaction_status}</strong>
                  </span>
                </div>
              )}
            </div>
          )}
        </CardContent>

        <Separator className="bg-[#E7ECF0]" />

        <CardFooter className="p-5 flex flex-col gap-2.5">
          {transaction?.orderId &&
            (isSuccessStatus || order?.status === "PAID") && (
              <Link
                to="/orders/$orderId/ticket"
                params={{ orderId: transaction.orderId }}
                className="w-full"
              >
                <Button className="w-full h-11 rounded-xl bg-[#2E9D70] hover:bg-[#24825c] text-white font-bold text-xs gap-1.5">
                  Buka E-Ticket
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            )}

          {transaction?.orderId && (
            <Link
              to="/orders/$orderId"
              params={{ orderId: transaction.orderId }}
              className="w-full"
            >
              <Button className="w-full h-11 rounded-xl bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-bold text-xs gap-1.5">
                Lihat Detail Pesanan
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          )}

          {transactionId && !isSuccessStatus && (
            <Button
              type="button"
              variant="outline"
              disabled={resyncMutation.isPending}
              onClick={handleResync}
              className="w-full h-10 rounded-xl border-[#E7ECF0] text-[#123B5D] font-bold text-xs gap-1.5"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  resyncMutation.isPending ? "animate-spin" : ""
                }`}
              />
              {resyncMutation.isPending
                ? "Mengecek Status..."
                : "Cek Ulang Status (Re-sync)"}
            </Button>
          )}

          <div className="grid grid-cols-2 gap-2 w-full">
            <Link to="/bookings" className="w-full">
              <Button
                variant="outline"
                className="w-full h-10 rounded-xl border-[#E7ECF0] text-[#172B3A] font-bold text-xs gap-1.5"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#2878A5]" />
                Pesanan Saya
              </Button>
            </Link>
            <Link to="/" className="w-full">
              <Button
                variant="outline"
                className="w-full h-10 rounded-xl border-[#E7ECF0] text-[#172B3A] font-bold text-xs gap-1.5"
              >
                <Home className="w-3.5 h-3.5 text-[#2878A5]" />
                Beranda
              </Button>
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
