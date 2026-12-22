import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function formatRupiah(
  value: string | number | undefined | null,
): string {
  if (value === undefined || value === null || value === "") return "Rp 0";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (Number.isNaN(num)) return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDateTime(value: string | undefined | null): string {
  if (!value) return "-";
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(d);
  } catch {
    return value;
  }
}

export function formatShortDate(value: string | undefined | null): string {
  if (!value) return "-";
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return value;
  }
}

export function formatDateRange(
  startDate?: string | null,
  endDate?: string | null,
): string {
  if (!startDate) return "-";
  const s = formatShortDate(startDate);
  if (!endDate) return s;
  const e = formatShortDate(endDate);
  return s === e ? s : `${s} - ${e}`;
}

export function formatPaymentMethodLabel(method?: string | null): string {
  if (!method || !method.trim()) return "Pembayaran Online";
  if (method.toLowerCase().includes("midtrans")) {
    return "Pembayaran Online";
  }
  return method.replace(/_/g, " ");
}

export function findActivePendingTransaction<
  T extends {
    status: string;
    isActive?: boolean;
    paymentExpireAt?: string | null;
    expiredAt?: string | null;
  },
>(transactions?: T[] | null): T | undefined {
  if (!Array.isArray(transactions) || transactions.length === 0) {
    return undefined;
  }
  const now = Date.now();
  return transactions.find((tx) => {
    const normalized = (tx.status || "").toUpperCase();
    if (normalized !== "PENDING" && normalized !== "INITIATED") {
      return false;
    }
    if (tx.isActive === false) {
      return false;
    }
    const expiryRaw = tx.paymentExpireAt || tx.expiredAt;
    if (expiryRaw) {
      const expiryMs = Date.parse(expiryRaw);
      if (!Number.isNaN(expiryMs) && expiryMs <= now) {
        return false;
      }
    }
    return true;
  });
}

interface OrderStatusBadgeProps {
  status: string;
  className?: string;
}

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
  const normalized = (status || "").toUpperCase();

  switch (normalized) {
    case "PAID":
    case "SUCCESS":
      return (
        <Badge
          className={cn(
            "bg-emerald-50 text-[#2E9D70] border border-[#2E9D70]/35 font-bold text-[10px]",
            className,
          )}
        >
          {normalized === "PAID" ? "Lunas (PAID)" : "Berhasil"}
        </Badge>
      );
    case "PENDING":
    case "INITIATED":
      return (
        <Badge
          className={cn(
            "bg-[#FFF7ED] text-[#D97706] border border-[#F4A340]/45 font-bold text-[10px]",
            className,
          )}
        >
          {normalized === "PENDING" ? "Menunggu Bayar" : "Diinisiasi"}
        </Badge>
      );
    case "CANCELLED":
    case "FAILED":
      return (
        <Badge
          className={cn(
            "bg-rose-50 text-[#D9534F] border border-[#D9534F]/35 font-bold text-[10px]",
            className,
          )}
        >
          {normalized === "CANCELLED" ? "Dibatalkan" : "Gagal"}
        </Badge>
      );
    case "EXPIRED":
      return (
        <Badge
          variant="outline"
          className={cn(
            "bg-slate-100 text-slate-600 border-slate-300 font-bold text-[10px]",
            className,
          )}
        >
          Kedaluwarsa
        </Badge>
      );
    case "REFUNDED":
      return (
        <Badge
          className={cn(
            "bg-purple-50 text-purple-700 border border-purple-300 font-bold text-[10px]",
            className,
          )}
        >
          Dana Kembali
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary" className={cn("text-[10px]", className)}>
          {status}
        </Badge>
      );
  }
}

export function PaymentCountdown({
  expiredAt,
  className,
}: {
  expiredAt?: string | null;
  className?: string;
}) {
  const [remainingMs, setRemainingMs] = useState<number>(() => {
    if (!expiredAt) return 0;
    return Math.max(0, new Date(expiredAt).getTime() - Date.now());
  });

  useEffect(() => {
    if (!expiredAt) return;
    const update = () => {
      setRemainingMs(
        Math.max(0, new Date(expiredAt).getTime() - Date.now()),
      );
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [expiredAt]);

  if (!expiredAt) return null;

  if (remainingMs <= 0) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 text-[11px] font-bold text-[#D9534F]",
          className,
        )}
      >
        <Clock className="w-3 h-3" />
        Waktu pembayaran habis
      </span>
    );
  }

  const totalSec = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-mono text-[11px] font-bold text-amber-700",
        className,
      )}
    >
      <Clock className="w-3 h-3 shrink-0" />
      {pad(hours)}:{pad(minutes)}:{pad(seconds)}
    </span>
  );
}
