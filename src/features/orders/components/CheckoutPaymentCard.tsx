import { useCallback, useEffect, useRef } from "react";
import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import { App } from "@capacitor/app";
import {
  Copy,
  CreditCard,
  ExternalLink,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  useOrderCheckout,
  useTransactionDetail,
  useTransactionResync,
} from "@/features/orders/hooks/order.hook";
import type {
  OrderDetailResponse,
  OrderTransactionResponse,
} from "@/features/orders/interface/order.type";
import {
  OrderStatusBadge,
  PaymentCountdown,
  formatRupiah,
} from "@/features/orders/components/OrderStatusBadge";

interface CheckoutPaymentCardProps {
  order: OrderDetailResponse;
  autoCheckout?: boolean;
}

async function openMidtransGatewayUrl(url: string) {
  if (Capacitor.isNativePlatform()) {
    try {
      await Browser.open({
        url,
        presentationStyle: "popover",
      });
      return;
    } catch {
      // Fallback below
    }
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

export function CheckoutPaymentCard({
  order,
  autoCheckout = false,
}: CheckoutPaymentCardProps) {
  const checkoutMutation = useOrderCheckout(order.id);
  const manualResyncMutation = useTransactionResync(order.id, false);
  const silentResyncMutation = useTransactionResync(order.id, true);

  const autoTriggeredRef = useRef(false);

  const activePendingTx: OrderTransactionResponse | undefined =
    order.transactions?.find(
      (tx) =>
        tx.isActive &&
        (tx.status === "PENDING" || tx.status === "INITIATED") &&
        new Date(tx.paymentExpireAt).getTime() > Date.now(),
    ) ||
    order.transactions?.find(
      (tx) => tx.status === "PENDING" || tx.status === "INITIATED",
    );

  // Poll transaction detail every 5s while PENDING
  useTransactionDetail(activePendingTx?.id, {
    enabled: Boolean(activePendingTx?.id) && order.status === "PENDING",
    refetchInterval:
      activePendingTx?.status === "PENDING" && order.status === "PENDING"
        ? 5000
        : false,
  });

  const handleSilentResync = useCallback(() => {
    if (
      activePendingTx?.id &&
      order.status === "PENDING" &&
      !silentResyncMutation.isPending
    ) {
      silentResyncMutation.mutate(activePendingTx.id);
    }
  }, [activePendingTx?.id, order.status, silentResyncMutation]);

  // Listen to visibilitychange + Capacitor Browser/App return events to auto-sync payment status
  useEffect(() => {
    if (!activePendingTx?.id || order.status !== "PENDING") return;

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        handleSilentResync();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    let browserHandle: { remove: () => Promise<void> } | null = null;
    let appHandle: { remove: () => Promise<void> } | null = null;

    if (Capacitor.isNativePlatform()) {
      Browser.addListener("browserFinished", () => {
        handleSilentResync();
      })
        .then((handle) => {
          browserHandle = handle;
        })
        .catch(() => {});

      App.addListener("appStateChange", ({ isActive }) => {
        if (isActive) {
          handleSilentResync();
        }
      })
        .then((handle) => {
          appHandle = handle;
        })
        .catch(() => {});
    }

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      browserHandle?.remove().catch(() => {});
      appHandle?.remove().catch(() => {});
    };
  }, [activePendingTx?.id, order.status, handleSilentResync]);

  const handleStartCheckout = useCallback(async () => {
    try {
      const res = await checkoutMutation.mutateAsync(order.id);
      if (res?.data?.gatewayRedirectUrl) {
        await openMidtransGatewayUrl(res.data.gatewayRedirectUrl);
      }
    } catch {
      // Handled by hook
    }
  }, [checkoutMutation, order.id]);

  // Auto-checkout once when redirected directly from CreateOrderSheet
  useEffect(() => {
    if (
      autoCheckout &&
      !autoTriggeredRef.current &&
      order.status === "PENDING" &&
      !activePendingTx &&
      !checkoutMutation.isPending
    ) {
      autoTriggeredRef.current = true;
      handleStartCheckout();
    }
  }, [
    autoCheckout,
    order.status,
    activePendingTx,
    checkoutMutation.isPending,
    handleStartCheckout,
  ]);

  if (order.status !== "PENDING") {
    return null;
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success("Kode pembayaran disalin!");
  };

  return (
    <Card className="bg-gradient-to-br from-[#FFFDF7] to-[#FFF7ED] border-[#F4A340]/45 rounded-2xl shadow-sm overflow-hidden">
      <CardContent className="p-4 space-y-3 text-xs">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <p className="font-extrabold text-sm text-[#172B3A] flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-[#F4A340]" />
              Menunggu Pembayaran
            </p>
            <p className="text-[11px] text-[#7B8794]">
              Selesaikan pembayaran sebelum batas waktu berakhir agar kursi Anda
              terkunci.
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="p-3 rounded-xl bg-white border border-[#E7ECF0] flex items-center justify-between">
          <div>
            <span className="text-[10px] text-[#7B8794] uppercase font-bold block">
              Total Tagihan
            </span>
            <span className="text-base font-black text-[#123B5D]">
              {formatRupiah(order.totalAmount)}
            </span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-[#7B8794] block">
              Sisa Waktu
            </span>
            <PaymentCountdown
              expiredAt={activePendingTx?.paymentExpireAt || order.expiredAt}
            />
          </div>
        </div>

        {activePendingTx?.paymentCode && (
          <div className="p-3 rounded-xl bg-white border border-[#E7ECF0] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] text-[#7B8794] block">
                Kode Pembayaran / Virtual Account
              </span>
              <span className="font-mono font-bold text-sm text-[#172B3A] truncate block">
                {activePendingTx.paymentCode}
              </span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleCopyCode(activePendingTx.paymentCode!)}
              className="h-8 px-2.5 text-[11px] rounded-lg border-[#E7ECF0] shrink-0"
            >
              <Copy className="w-3.5 h-3.5 mr-1" />
              Salin
            </Button>
          </div>
        )}

        {activePendingTx?.gatewayRedirectUrl ? (
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              onClick={() =>
                openMidtransGatewayUrl(activePendingTx.gatewayRedirectUrl)
              }
              className="w-full h-11 rounded-xl bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-bold text-xs shadow-sm gap-1.5"
            >
              <ExternalLink className="w-4 h-4" />
              Lanjutkan Pembayaran Midtrans
            </Button>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={manualResyncMutation.isPending}
                onClick={() => manualResyncMutation.mutate(activePendingTx.id)}
                className="h-9 rounded-xl text-[11px] font-bold border-[#E7ECF0] bg-white text-[#123B5D]"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 mr-1.5 ${
                    manualResyncMutation.isPending ? "animate-spin" : ""
                  }`}
                />
                {manualResyncMutation.isPending
                  ? "Mengecek..."
                  : "Cek Status Bayar"}
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={checkoutMutation.isPending}
                onClick={handleStartCheckout}
                className="h-9 rounded-xl text-[11px] font-bold border-[#E7ECF0] bg-white text-[#7B8794]"
              >
                {checkoutMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                ) : (
                  <CreditCard className="w-3.5 h-3.5 mr-1" />
                )}
                Buat Link Baru
              </Button>
            </div>
          </div>
        ) : (
          <Button
            type="button"
            disabled={checkoutMutation.isPending}
            onClick={handleStartCheckout}
            className="w-full h-11 rounded-xl bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-bold text-xs shadow-md gap-2"
          >
            {checkoutMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Membuka Midtrans Snap...
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4" />
                Bayar Sekarang via Midtrans
              </>
            )}
          </Button>
        )}

        <p className="text-[10px] text-[#7B8794] flex items-center gap-1 justify-center pt-0.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#2E9D70]" />
          Transaksi aman & terverifikasi otomatis oleh Midtrans
        </p>
      </CardContent>
    </Card>
  );
}
