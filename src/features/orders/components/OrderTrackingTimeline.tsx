import { useState } from "react";
import {
  Ban,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  Receipt,
  RotateCcw,
  Ticket,
} from "lucide-react";
import type {
  OrderDetailResponse,
  TransactionLogResponse,
} from "@/features/orders/interface/order.type";
import {
  formatDateTime,
  formatPaymentMethodLabel,
} from "@/features/orders/components/OrderStatusBadge";
import { cn } from "@/lib/utils";

interface OrderTrackingTimelineProps {
  order: OrderDetailResponse;
  transactionLogs?: TransactionLogResponse[];
}

export function OrderTrackingTimeline({
  order,
  transactionLogs = [],
}: OrderTrackingTimelineProps) {
  const [showLogs, setShowLogs] = useState(false);

  const hasTransaction = Boolean(
    order.transactions && order.transactions.length > 0,
  );
  const isPaid = order.status === "PAID";
  const isCancelled = order.status === "CANCELLED";
  const isExpired = order.status === "EXPIRED";
  const isRefunded = order.status === "REFUNDED";

  const steps = [
    {
      key: "created",
      title: "Pesanan Dibuat",
      subtitle: formatDateTime(order.createdAt),
      done: true,
      active: !hasTransaction && order.status === "PENDING",
      icon: Receipt,
    },
    {
      key: "checkout",
      title: "Inisiasi Pembayaran",
      subtitle: hasTransaction
        ? `Transaksi dibuat (${formatPaymentMethodLabel(order.transactions[0]?.paymentMethod)})`
        : "Menunggu tombol Bayar ditekan",
      done: hasTransaction || isPaid || isRefunded,
      active: hasTransaction && order.status === "PENDING",
      icon: CreditCard,
    },
    ...(isCancelled
      ? [
          {
            key: "cancelled",
            title: "Pesanan Dibatalkan",
            subtitle: order.cancelledReason
              ? `${formatDateTime(order.cancelledAt)} • ${order.cancelledReason}`
              : formatDateTime(order.cancelledAt),
            done: true,
            active: true,
            destructive: true,
            icon: Ban,
          },
        ]
      : isExpired
        ? [
            {
              key: "expired",
              title: "Batas Pembayaran Habis",
              subtitle: formatDateTime(order.expiredAt),
              done: true,
              active: true,
              destructive: true,
              icon: Clock,
            },
          ]
        : isRefunded
          ? [
              {
                key: "refunded",
                title: "Dana Dikembalikan (Refund)",
                subtitle: "Transaksi telah direfund dan kursi dilepas",
                done: true,
                active: true,
                icon: RotateCcw,
              },
            ]
          : [
              {
                key: "paid",
                title: "Lunas & E-Ticket Terbit",
                subtitle: isPaid
                  ? formatDateTime(order.paidAt)
                  : "Otomatis aktif setelah pembayaran terkonfirmasi",
                done: isPaid,
                active: isPaid,
                icon: Ticket,
              },
            ]),
  ];

  return (
    <div className="p-4 rounded-2xl bg-white border border-[#E7ECF0] shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#123B5D]">
          Pelacakan Status Pesanan
        </h3>
        <span className="text-[10px] font-mono text-[#7B8794]">
          #{order.orderNumber}
        </span>
      </div>

      <div className="space-y-3 pl-1">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isLast = index === steps.length - 1;
          const isDestructive = Boolean((step as { destructive?: boolean }).destructive);

          return (
            <div key={step.key} className="relative flex gap-3">
              {!isLast && (
                <span
                  className={cn(
                    "absolute left-3.5 top-7 bottom-[-12px] w-0.5",
                    step.done ? "bg-[#2E9D70]/50" : "bg-[#E7ECF0]",
                  )}
                />
              )}
              <div
                className={cn(
                  "w-7 h-7 rounded-full flex items-center justify-center shrink-0 border z-10",
                  isDestructive
                    ? "bg-rose-50 border-[#D9534F]/40 text-[#D9534F]"
                    : step.done
                      ? "bg-emerald-50 border-[#2E9D70]/40 text-[#2E9D70]"
                      : step.active
                        ? "bg-[#FFF7ED] border-[#F4A340]/50 text-[#D97706]"
                        : "bg-[#F7F9FC] border-[#E7ECF0] text-[#7B8794]",
                )}
              >
                {step.done && !isDestructive ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Icon className="w-3.5 h-3.5" />
                )}
              </div>

              <div className="pb-1 min-w-0">
                <p
                  className={cn(
                    "text-xs font-bold",
                    isDestructive
                      ? "text-[#D9534F]"
                      : step.done || step.active
                        ? "text-[#172B3A]"
                        : "text-[#7B8794]",
                  )}
                >
                  {step.title}
                </p>
                <p className="text-[11px] text-[#7B8794] leading-snug">
                  {step.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {transactionLogs.length > 0 && (
        <div className="pt-2 border-t border-[#E7ECF0]">
          <button
            type="button"
            onClick={() => setShowLogs((prev) => !prev)}
            className="w-full flex items-center justify-between text-[11px] font-bold text-[#2878A5] hover:underline py-1"
          >
            <span>
              Log Aktivitas Pembayaran ({transactionLogs.length})
            </span>
            {showLogs ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {showLogs && (
            <div className="mt-2 space-y-2 max-h-48 overflow-y-auto pr-1">
              {transactionLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded-xl bg-[#F7F9FC] border border-[#E7ECF0] text-[11px] space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#172B3A]">
                      {log.statusFrom} → {log.statusTo}
                    </span>
                    <span className="text-[10px] text-[#7B8794]">
                      {formatDateTime(log.receatedAt)}
                    </span>
                  </div>
                  {log.message && (
                    <p className="text-[#7B8794]">{log.message}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
