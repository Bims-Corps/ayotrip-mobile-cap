import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Copy,
  ExternalLink,
  MapPin,
  Package,
  Share2,
  Ticket,
  User,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrderDetail } from "@/features/orders/hooks/order.hook";
import { useEventDetail } from "@/features/events/hooks/event.hook";
import {
  OrderStatusBadge,
  formatDateRange,
  formatDateTime,
  formatRupiah,
} from "@/features/orders/components/OrderStatusBadge";

interface ETicketViewProps {
  orderId: string;
}

export function ETicketView({ orderId }: ETicketViewProps) {
  const {
    data: orderResponse,
    isLoading,
    isError,
  } = useOrderDetail(orderId);
  const order = orderResponse?.data;

  const mainItem = useMemo(() => {
    if (!order?.orderItems?.length) return undefined;
    return (
      order.orderItems.find((item) => !item.addonId && item.eventDeparture) ||
      order.orderItems[0]
    );
  }, [order?.orderItems]);

  const eventId = mainItem?.eventDeparture?.eventId || "";
  const { data: eventResponse } = useEventDetail(eventId, {
    enabled: Boolean(eventId) && order?.status === "PAID",
  });
  const eventDetail = eventResponse?.data;

  const totalSeats = useMemo(() => {
    if (!order?.orderItems?.length) return 0;
    const seatItems = order.orderItems.filter(
      (item) => item.type === "EVENT" || !item.addonId,
    );
    if (seatItems.length > 0) {
      return seatItems.reduce((sum, item) => sum + item.quantity, 0);
    }
    return mainItem?.quantity ?? 0;
  }, [order?.orderItems, mainItem]);

  const addonItems = useMemo(
    () =>
      (order?.orderItems || []).filter(
        (item) => item.type === "ADDON" || Boolean(item.addonId || item.addon),
      ),
    [order?.orderItems],
  );

  const qrPayload = useMemo(() => {
    if (!order) return "";
    return JSON.stringify({
      orderId: order.id,
      orderNumber: order.orderNumber,
    });
  }, [order]);

  if (isLoading) {
    return (
      <div className="p-4 space-y-4 bg-[#F7F9FC]">
        <Skeleton className="h-10 w-1/2 rounded-xl bg-[#E7ECF0]" />
        <Skeleton className="h-[460px] w-full rounded-3xl bg-[#E7ECF0]" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="p-6 text-center space-y-4 bg-[#F7F9FC]">
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-[#D9534F]">
          <p className="font-bold text-sm">E-Ticket tidak ditemukan</p>
        </div>
        <Link to="/bookings">
          <Button className="bg-[#123B5D] text-white rounded-xl text-xs">
            Kembali ke Daftar Pesanan
          </Button>
        </Link>
      </div>
    );
  }

  if (order.status !== "PAID") {
    return (
      <div className="p-4 space-y-4 bg-[#F7F9FC]">
        <Link
          to="/orders/$orderId"
          params={{ orderId: order.id }}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123B5D]"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Detail Pesanan
        </Link>

        <Card className="bg-white border-[#E7ECF0] rounded-2xl shadow-sm">
          <CardContent className="p-5 space-y-3 text-center">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-[#FFF7ED] text-[#F4A340] flex items-center justify-center">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h1 className="text-base font-extrabold text-[#172B3A]">
              E-Ticket Belum Tersedia
            </h1>
            <p className="text-xs text-[#7B8794]">
              E-Ticket resmi hanya diterbitkan untuk pesanan berstatus{" "}
              <strong>PAID</strong>. Status pesanan #{order.orderNumber} saat
              ini:
            </p>
            <div className="flex justify-center">
              <OrderStatusBadge status={order.status} />
            </div>
            <div className="pt-2">
              <Link
                to="/orders/$orderId"
                params={{ orderId: order.id }}
                className="block"
              >
                <Button className="w-full h-10 bg-[#123B5D] text-white text-xs font-bold rounded-xl">
                  {order.status === "PENDING"
                    ? "Selesaikan Pembayaran"
                    : "Lihat Detail Pesanan"}
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const customerName =
    order.account?.profile?.displayName ||
    order.account?.username ||
    order.accountId;

  const handleCopyOrderNumber = () => {
    navigator.clipboard.writeText(order.orderNumber);
    toast.success("Nomor order disalin!");
  };

  const handleShareTicket = () => {
    const shareText = `E-Ticket AyoTrip #${order.orderNumber} — ${mainItem?.eventName || "Perjalanan Wisata"} (${totalSeats} Kursi)`;
    if (navigator.share) {
      navigator
        .share({
          title: `E-Ticket #${order.orderNumber}`,
          text: shareText,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(shareText);
      toast.info("Detail E-Ticket disalin ke clipboard!");
    }
  };

  const openGoogleMaps = () => {
    if (!eventDetail?.destination) return;
    const query =
      eventDetail.destination.coordinates ||
      eventDetail.destination.displayName;
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
      "_blank",
    );
  };

  return (
    <div className="p-4 space-y-4 pb-24 bg-[#F7F9FC]">
      <div className="flex items-center justify-between gap-2">
        <Link
          to="/orders/$orderId"
          params={{ orderId: order.id }}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123B5D]"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Detail
        </Link>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleShareTicket}
          className="h-8 px-3 text-xs rounded-xl border-[#E7ECF0] bg-white text-[#123B5D] font-bold gap-1.5"
        >
          <Share2 className="w-3.5 h-3.5" />
          Bagikan
        </Button>
      </div>

      {/* Boarding Pass Card */}
      <Card className="bg-white border-2 border-[#123B5D]/15 rounded-3xl shadow-md overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#123B5D] to-[#2878A5] text-white p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Ticket className="w-5 h-5 text-[#F4A340]" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase tracking-wider font-bold text-[#F4A340] block">
                AyoTrip E-Ticket Resmi
              </span>
              <h1 className="text-base font-black truncate">
                #{order.orderNumber}
              </h1>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#2E9D70] text-white text-[10px] font-extrabold shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
            LUNAS
          </span>
        </div>

        <CardContent className="p-5 space-y-5 text-xs">
          {/* QR Code Section */}
          <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-dashed border-[#2878A5]/40 flex flex-col items-center text-center space-y-2.5">
            <div className="bg-white p-2.5 rounded-2xl border border-[#E7ECF0] shadow-xs">
              <QRCodeSVG
                value={qrPayload}
                size={180}
                level="M"
                includeMargin
              />
            </div>
            <div className="space-y-0.5">
              <p className="text-[10px] text-[#7B8794]">
                Tunjukkan QR Code ini kepada pemandu / penyelenggara saat
                registrasi ulang
              </p>
              <button
                type="button"
                onClick={handleCopyOrderNumber}
                className="inline-flex items-center gap-1 font-mono font-extrabold text-sm text-[#123B5D] hover:underline"
              >
                {order.orderNumber}
                <Copy className="w-3.5 h-3.5 text-[#2878A5]" />
              </button>
            </div>
          </div>

          {/* Event & Schedule Info */}
          <div className="space-y-2.5">
            <div>
              <span className="text-[10px] font-bold text-[#7B8794] uppercase tracking-wider block">
                Paket Wisata / Event
              </span>
              <h2 className="text-base font-extrabold text-[#172B3A] mt-0.5">
                {mainItem?.eventName || mainItem?.orderName || "-"}
              </h2>
              <p className="text-xs text-[#7B8794]">
                Penyelenggara:{" "}
                <strong className="text-[#172B3A]">
                  {mainItem?.providerName || "-"}
                </strong>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-[#F7F9FC] border border-[#E7ECF0] space-y-1">
                <span className="text-[10px] text-[#7B8794] flex items-center gap-1">
                  <CalendarDays className="w-3.5 h-3.5 text-[#2878A5]" />
                  Jadwal Trip
                </span>
                <p className="font-bold text-[#172B3A]">
                  {formatDateRange(
                    mainItem?.eventDeparture?.startDate ||
                      mainItem?.eventStartDate,
                    mainItem?.eventDeparture?.endDate || mainItem?.eventEndDate,
                  )}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#F7F9FC] border border-[#E7ECF0] space-y-1">
                <span className="text-[10px] text-[#7B8794] flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#F4A340]" />
                  Total Kursi
                </span>
                <p className="font-extrabold text-sm text-[#123B5D]">
                  {totalSeats} Kursi
                </p>
                {mainItem?.eventDeparture?.tripType && (
                  <Badge
                    variant="outline"
                    className="text-[9px] border-[#E7ECF0]"
                  >
                    {mainItem.eventDeparture.tripType.replace(/_/g, " ")}
                  </Badge>
                )}
              </div>
            </div>

            {/* Destination & Maps */}
            {eventDetail?.destination && (
              <div className="p-3 rounded-xl bg-[#EBF3F8] border border-[#2878A5]/25 flex items-center justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <span className="text-[10px] font-bold text-[#123B5D] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#F4A340]" />
                    {eventDetail.destination.displayName}
                  </span>
                  <p className="text-[11px] text-[#7B8794] truncate">
                    {eventDetail.destination.addressName}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={openGoogleMaps}
                  className="h-8 px-2.5 text-[10px] bg-white border-[#E7ECF0] text-[#123B5D] font-bold rounded-lg shrink-0 gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  Peta
                </Button>
              </div>
            )}
          </div>

          {/* Buyer Details */}
          <div className="pt-3 border-t border-[#E7ECF0] space-y-2">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#123B5D] flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#2878A5]" />
              Identitas Pemesan
            </h3>
            <div className="p-3 rounded-xl bg-[#F7F9FC] border border-[#E7ECF0] space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#7B8794]">Nama</span>
                <span className="font-bold text-[#172B3A]">{customerName}</span>
              </div>
              {order.account?.email && (
                <div className="flex justify-between">
                  <span className="text-[#7B8794]">Email</span>
                  <span className="font-medium text-[#172B3A]">
                    {order.account.email}
                  </span>
                </div>
              )}
              {order.account?.phoneNumber && (
                <div className="flex justify-between">
                  <span className="text-[#7B8794]">No. Telepon</span>
                  <span className="font-medium text-[#172B3A]">
                    {order.account.phoneNumber}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#7B8794]">Dibayar Pada</span>
                <span className="font-medium text-[#2E9D70]">
                  {formatDateTime(order.paidAt)}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[#E7ECF0]">
                <span className="text-[#7B8794]">Total Pembayaran</span>
                <span className="font-extrabold text-[#123B5D]">
                  {formatRupiah(order.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Addons if any */}
          {addonItems.length > 0 && (
            <div className="pt-2 border-t border-[#E7ECF0] space-y-2">
              <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#123B5D] flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-[#2878A5]" />
                Addon Tambahan
              </h3>
              <div className="space-y-1.5">
                {addonItems.map((addon) => (
                  <div
                    key={addon.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F9FC] border border-[#E7ECF0]"
                  >
                    <span className="font-semibold text-[#172B3A]">
                      {addon.addon?.name || addon.orderName} (x{addon.quantity})
                    </span>
                    <span className="font-bold text-[#123B5D]">
                      {formatRupiah(addon.totalPrice)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
