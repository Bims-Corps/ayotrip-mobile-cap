import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Eye,
  QrCode,
  RefreshCw,
  Search,
  TicketCheck,
  Users,
  X,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyOrders } from "@/features/orders/hooks/order.hook";
import type { OrderStatus } from "@/features/orders/interface/order.type";
import {
  OrderStatusBadge,
  PaymentCountdown,
  formatDateRange,
  formatDateTime,
  formatRupiah,
} from "@/features/orders/components/OrderStatusBadge";

type StatusTab = "ALL" | OrderStatus;

const STATUS_TABS: Array<{ value: StatusTab; label: string }> = [
  { value: "ALL", label: "Semua" },
  { value: "PENDING", label: "Menunggu Bayar" },
  { value: "PAID", label: "Lunas" },
  { value: "CANCELLED", label: "Dibatalkan" },
  { value: "EXPIRED", label: "Kedaluwarsa" },
  { value: "REFUNDED", label: "Refund" },
];

export function OrderListView() {
  const [statusTab, setStatusTab] = useState<StatusTab>("ALL");
  const [orderNumberSearch, setOrderNumberSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  const {
    data: ordersResponse,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useMyOrders({
    page,
    limit,
    status: statusTab === "ALL" ? undefined : statusTab,
    orderNumber: orderNumberSearch.trim() || undefined,
    sort: "desc",
    sortTarget: "createdAt",
  });

  const orders = ordersResponse?.data || [];
  const meta = ordersResponse?.meta;
  const totalPages = meta?.totalPages || 1;

  return (
    <div className="p-4 space-y-4 pb-24 bg-[#F7F9FC]">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <h1 className="text-lg font-extrabold text-[#172B3A] flex items-center gap-2">
            <TicketCheck className="w-5 h-5 text-[#123B5D]" />
            Pesanan & E-Ticket Saya
          </h1>
          <p className="text-xs text-[#7B8794]">
            Lacak pembayaran Midtrans, status order, dan buka E-Ticket Anda.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isFetching}
          onClick={() => refetch()}
          className="h-8 px-2.5 rounded-xl border-[#E7ECF0] bg-white text-[#123B5D] text-xs font-bold shrink-0"
          aria-label="Segarkan daftar pesanan"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`}
          />
        </Button>
      </div>

      {/* Search by Order Number */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7B8794]" />
        <Input
          placeholder="Cari nomor order (contoh: ORD-...)"
          value={orderNumberSearch}
          onChange={(e) => {
            setOrderNumberSearch(e.target.value);
            setPage(1);
          }}
          className="pl-10 pr-9 h-10 bg-white border-[#E7ECF0] rounded-2xl text-xs"
        />
        {orderNumberSearch && (
          <button
            type="button"
            onClick={() => {
              setOrderNumberSearch("");
              setPage(1);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7B8794] hover:text-[#172B3A]"
            aria-label="Hapus pencarian"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
        {STATUS_TABS.map((tab) => {
          const isActive = statusTab === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setStatusTab(tab.value);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                isActive
                  ? "bg-[#123B5D] text-white shadow-xs"
                  : "bg-white text-[#7B8794] hover:text-[#172B3A] border border-[#E7ECF0]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {isError ? (
        <div className="p-5 text-center bg-rose-50 border border-rose-200 rounded-2xl space-y-2">
          <p className="text-xs font-bold text-[#D9534F]">
            Gagal memuat daftar pesanan
          </p>
          <Button
            type="button"
            size="sm"
            onClick={() => refetch()}
            className="bg-[#123B5D] text-white text-xs rounded-xl"
          >
            Coba Lagi
          </Button>
        </div>
      ) : isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-4 bg-white rounded-2xl border border-[#E7ECF0] space-y-3"
            >
              <Skeleton className="h-4 w-1/2 bg-[#E7ECF0]" />
              <Skeleton className="h-12 w-full bg-[#E7ECF0]" />
              <Skeleton className="h-8 w-full bg-[#E7ECF0]" />
            </div>
          ))}
        </div>
      ) : orders.length > 0 ? (
        <div className="space-y-3">
          {orders.map((order) => {
            const items = order.orderItems || [];
            const mainItem =
              items.find((it) => it.type === "EVENT" || !it.addonId) ||
              items[0];
            const totalSeats = items
              .filter((it) => it.type === "EVENT" || !it.addonId)
              .reduce((sum, it) => sum + (it.quantity || 0), 0);
            const addonCount = items.filter(
              (it) => it.type === "ADDON" || Boolean(it.addonId),
            ).length;

            const startDate =
              mainItem?.eventDeparture?.startDate || mainItem?.eventStartDate;
            const endDate =
              mainItem?.eventDeparture?.endDate || mainItem?.eventEndDate;

            const isPending = order.status === "PENDING";
            const isPaid = order.status === "PAID";

            return (
              <Card
                key={order.id}
                className="bg-white border-[#E7ECF0] text-[#172B3A] overflow-hidden shadow-sm rounded-2xl"
              >
                <CardContent className="p-4 space-y-3 text-xs">
                  {/* Top Row */}
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E7ECF0]">
                    <div className="min-w-0">
                      <span className="text-[10px] text-[#7B8794] block">
                        Nomor Order
                      </span>
                      <span className="font-mono font-extrabold text-[#123B5D] truncate block">
                        {order.orderNumber}
                      </span>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>

                  {/* Event Summary (from orderItems) */}
                  <div className="space-y-1.5">
                    <h3 className="font-extrabold text-sm text-[#172B3A] line-clamp-1">
                      {mainItem?.eventName ||
                        mainItem?.orderName ||
                        `Order #${order.orderNumber}`}
                    </h3>

                    {mainItem?.providerName && (
                      <p className="text-[11px] text-[#7B8794]">
                        Penyelenggara:{" "}
                        <strong className="text-[#172B3A]">
                          {mainItem.providerName}
                        </strong>
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#7B8794]">
                      {startDate && (
                        <span className="flex items-center gap-1">
                          <CalendarDays className="w-3.5 h-3.5 text-[#2878A5]" />
                          {formatDateRange(startDate, endDate)}
                        </span>
                      )}
                      {totalSeats > 0 && (
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[#F4A340]" />
                          {totalSeats} Kursi
                          {addonCount > 0 ? ` + ${addonCount} Addon` : ""}
                        </span>
                      )}
                    </div>

                    {isPending ? (
                      <div className="pt-0.5 flex items-center justify-between text-[11px]">
                        <span className="text-[#7B8794]">Batas Bayar:</span>
                        <PaymentCountdown expiredAt={order.expiredAt} />
                      </div>
                    ) : (
                      <p className="text-[10px] text-[#7B8794]">
                        Dibuat: {formatDateTime(order.createdAt)}
                      </p>
                    )}
                  </div>

                  {/* Footer Price & Actions */}
                  <div className="pt-3 border-t border-[#E7ECF0] flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-[#7B8794] block">
                        Total Tagihan
                      </span>
                      <span className="font-black text-sm text-[#123B5D]">
                        {formatRupiah(order.totalAmount)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Link
                        to="/orders/$orderId"
                        params={{ orderId: order.id }}
                      >
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 px-2.5 text-[11px] border-[#E7ECF0] text-[#172B3A] rounded-xl font-bold gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Detail
                        </Button>
                      </Link>

                      {isPending && (
                        <Link
                          to="/orders/$orderId"
                          params={{ orderId: order.id }}
                          search={{ autoCheckout: true }}
                        >
                          <Button
                            size="sm"
                            className="h-8 px-3 text-[11px] bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-bold rounded-xl gap-1"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            Bayar
                          </Button>
                        </Link>
                      )}

                      {isPaid && (
                        <Link
                          to="/orders/$orderId/ticket"
                          params={{ orderId: order.id }}
                        >
                          <Button
                            size="sm"
                            className="h-8 px-3 text-[11px] bg-[#2E9D70] hover:bg-[#25855e] text-white font-bold rounded-xl gap-1"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                            E-Ticket
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-xs">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-8 px-3 rounded-xl border-[#E7ECF0] bg-white gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Sebelumnya
              </Button>
              <span className="text-[11px] font-semibold text-[#7B8794]">
                Halaman {page} dari {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="h-8 px-3 rounded-xl border-[#E7ECF0] bg-white gap-1"
              >
                Berikutnya
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="p-8 text-center bg-white rounded-2xl border border-[#E7ECF0] space-y-3 shadow-sm">
          <TicketCheck className="w-10 h-10 text-[#7B8794] mx-auto" />
          <h4 className="text-sm font-bold text-[#172B3A]">
            Belum Ada Pesanan
          </h4>
          <p className="text-xs text-[#7B8794]">
            {statusTab === "ALL"
              ? "Anda belum pernah melakukan pemesanan trip. Mulai jelajahi event seru sekarang!"
              : "Tidak ada pesanan dengan status yang dipilih."}
          </p>
          <Link to="/">
            <Button
              size="sm"
              className="bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-bold text-xs mt-1 rounded-xl"
            >
              Jelajahi Event
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
