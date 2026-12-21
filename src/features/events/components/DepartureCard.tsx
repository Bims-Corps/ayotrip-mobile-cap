import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarDays, Clock, Heart, MapPin, Users } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import type { DeparturePublicListItem } from "@/features/events/interface/event.type";
import {
  formatEventDateRange,
  formatTripTypeLabel,
  getEventCoverImage,
  TRIP_TYPE_LABELS,
} from "@/features/events/components/event.utils";
import { wishlistService } from "@/services/wishlistService";
import { formatRupiah, formatUrlServer, getInitials } from "@/utils/helper";
import { BRAND_NAME } from "@/utils/config";

interface DepartureCardProps {
  item: DeparturePublicListItem;
  variant?: "default" | "compact";
}

export function DepartureCard({
  item,
  variant = "default",
}: DepartureCardProps) {
  const { event } = item;
  const [isWishlisted, setIsWishlisted] = useState(() =>
    wishlistService.isInWishlist(event.id),
  );

  useEffect(() => {
    const handleSync = () => {
      setIsWishlisted(wishlistService.isInWishlist(event.id));
    };
    window.addEventListener("ayotrip_wishlist_updated", handleSync);
    return () =>
      window.removeEventListener("ayotrip_wishlist_updated", handleSync);
  }, [event.id]);

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = wishlistService.toggleWishlist(event.id);
    setIsWishlisted(added);
    toast.success(added ? "Disimpan ke Favorit" : "Dihapus dari Favorit");
  };

  const coverUrl = formatUrlServer(getEventCoverImage(event));
  const tripTypeKey = item.tripType || event.tripType;
  const tripBadgeClass =
    TRIP_TYPE_LABELS[tripTypeKey]?.className ||
    "bg-[#EBF3F8] text-[#123B5D] border border-[#2878A5]/25";
  const locationLabel =
    event.destination?.displayName ||
    event.eventRegency?.name ||
    "Nusantara";
  const providerLogo = formatUrlServer(event.provider?.logoUrl);
  const providerName = event.provider?.brandName || `Mitra ${BRAND_NAME}`;
  const isClosed = !item.isActive || item.isFull || item.seatAvailable <= 0;

  if (variant === "compact") {
    return (
      <Link
        to="/events/$eventId"
        params={{ eventId: event.id }}
        className="group flex gap-3 p-2.5 rounded-2xl bg-white border border-[#E7ECF0] shadow-xs hover:shadow-md transition-all active:scale-[0.99]"
      >
        <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-[#EBF3F8]">
          <img
            src={coverUrl}
            alt={event.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span
            className={`absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
              isClosed
                ? "bg-[#D9534F] text-white"
                : "bg-black/65 text-white backdrop-blur-xs"
            }`}
          >
            {isClosed ? "Penuh" : `${item.seatAvailable} Kursi`}
          </span>
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${tripBadgeClass}`}
              >
                {formatTripTypeLabel(tripTypeKey)}
              </span>
              {event.type?.displayName && (
                <span className="text-[10px] font-medium text-[#7B8794] truncate">
                  {event.type.displayName}
                </span>
              )}
            </div>

            <h3 className="text-xs font-extrabold text-[#172B3A] line-clamp-2 leading-snug">
              {event.name}
            </h3>

            <div className="flex items-center gap-2 text-[10px] text-[#7B8794]">
              <span className="inline-flex items-center gap-1 truncate">
                <CalendarDays className="w-3 h-3 text-[#2878A5] shrink-0" />
                <span className="truncate">
                  {formatEventDateRange(item.startDate, item.endDate)}
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-[10px] text-[#7B8794] truncate">
              <MapPin className="w-3 h-3 text-[#F4A340] shrink-0" />
              <span className="truncate">{locationLabel}</span>
            </span>
            <span className="text-xs font-black text-[#123B5D] shrink-0">
              {formatRupiah(item.price)}
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to="/events/$eventId"
      params={{ eventId: event.id }}
      className="group block bg-white rounded-2xl border border-[#E7ECF0] overflow-hidden shadow-xs hover:shadow-md transition-all active:scale-[0.99]"
    >
      <div className="relative h-44 w-full overflow-hidden bg-[#EBF3F8]">
        <img
          src={coverUrl}
          alt={event.name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-white/95 text-[#123B5D] text-[10px] font-bold shadow-xs">
              {formatTripTypeLabel(tripTypeKey)}
            </span>
            {event.isOnAir && (
              <span className="px-2 py-0.5 rounded-full bg-[#F4A340] text-slate-950 text-[9px] font-black">
                LIVE
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleWishlist}
            className={`h-8 w-8 rounded-full flex items-center justify-center backdrop-blur-md transition-colors ${
              isWishlisted
                ? "bg-[#D9534F] text-white"
                : "bg-black/40 text-white hover:bg-black/60"
            }`}
            aria-label="Simpan ke favorit"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? "fill-white" : ""}`} />
          </button>
        </div>

        <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1 text-[10px] text-white/90 font-semibold">
              <MapPin className="w-3 h-3 text-[#F4A340] shrink-0" />
              <span className="truncate">{locationLabel}</span>
            </div>
            <h3 className="text-sm font-extrabold text-white line-clamp-1 drop-shadow-xs">
              {event.name}
            </h3>
          </div>

          <span
            className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
              isClosed
                ? "bg-[#D9534F] text-white"
                : "bg-[#2E9D70] text-white"
            }`}
          >
            <Users className="w-3 h-3" />
            {isClosed ? "Penuh" : `${item.seatAvailable} Kursi`}
          </span>
        </div>
      </div>

      <div className="p-3 space-y-2.5">
        <div className="flex items-center justify-between text-[11px] text-[#7B8794]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#172B3A]">
            <CalendarDays className="w-3.5 h-3.5 text-[#2878A5]" />
            {formatEventDateRange(item.startDate, item.endDate)}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#123B5D] bg-[#EBF3F8] px-2 py-0.5 rounded-full">
            <Clock className="w-3 h-3 text-[#2878A5]" />
            {item.duration || event.dayDuration} Hari
          </span>
        </div>

        <div className="pt-2 border-t border-[#E7ECF0] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Avatar size="sm" className="border border-[#E7ECF0]">
              {providerLogo && (
                <AvatarImage src={providerLogo} alt={providerName} />
              )}
              <AvatarFallback className="bg-[#EBF3F8] text-[#123B5D] text-[10px] font-bold">
                {getInitials(providerName)}
              </AvatarFallback>
            </Avatar>
            <span className="text-[11px] font-semibold text-[#7B8794] truncate">
              {providerName}
            </span>
          </div>

          <div className="text-right shrink-0">
            <span className="text-[9px] text-[#7B8794] block leading-none">
              Mulai dari
            </span>
            <span className="text-sm font-black text-[#123B5D]">
              {formatRupiah(item.price)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function DepartureCardSkeleton({
  variant = "default",
}: {
  variant?: "default" | "compact";
}) {
  if (variant === "compact") {
    return (
      <div className="flex gap-3 p-2.5 rounded-2xl bg-white border border-[#E7ECF0]">
        <Skeleton className="w-24 h-24 rounded-xl shrink-0 bg-[#E7ECF0]" />
        <div className="flex-1 space-y-2 py-1">
          <Skeleton className="h-3.5 w-20 rounded-full bg-[#E7ECF0]" />
          <Skeleton className="h-4 w-full bg-[#E7ECF0]" />
          <Skeleton className="h-3 w-2/3 bg-[#E7ECF0]" />
          <div className="flex justify-between pt-1">
            <Skeleton className="h-3 w-24 bg-[#E7ECF0]" />
            <Skeleton className="h-4 w-20 bg-[#E7ECF0]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#E7ECF0] bg-white overflow-hidden">
      <Skeleton className="h-44 w-full bg-[#E7ECF0]" />
      <div className="p-3 space-y-2.5">
        <div className="flex justify-between">
          <Skeleton className="h-3.5 w-36 bg-[#E7ECF0]" />
          <Skeleton className="h-4 w-16 rounded-full bg-[#E7ECF0]" />
        </div>
        <div className="pt-2 border-t border-[#E7ECF0] flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-6 rounded-full bg-[#E7ECF0]" />
            <Skeleton className="h-3 w-24 bg-[#E7ECF0]" />
          </div>
          <Skeleton className="h-5 w-24 bg-[#E7ECF0]" />
        </div>
      </div>
    </div>
  );
}
