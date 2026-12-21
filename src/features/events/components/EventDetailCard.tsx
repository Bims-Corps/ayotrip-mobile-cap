import { Link } from "@tanstack/react-router";
import { Clock, MapPin, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { EventListResponse } from "@/features/events/interface/event.type";
import {
  formatTripTypeLabel,
  getEventCoverImage,
  TRIP_TYPE_LABELS,
} from "@/features/events/components/event.utils";
import { formatRupiah, formatUrlServer, stripHtml } from "@/utils/helper";

interface EventDetailCardProps {
  item: EventListResponse;
}

export function EventDetailCard({ item }: EventDetailCardProps) {
  const coverUrl = formatUrlServer(getEventCoverImage(item));
  const tripBadgeClass =
    TRIP_TYPE_LABELS[item.tripType]?.className ||
    "bg-[#EBF3F8] text-[#123B5D] border border-[#2878A5]/25";
  const locationLabel =
    item.destination?.displayName ||
    item.eventRegency?.name ||
    "Indonesia";
  const resolvedSummary = item.summary?.trim() || stripHtml(item.description);

  return (
    <Link
      to="/events/$eventId"
      params={{ eventId: item.id }}
      className="group block p-2.5 rounded-2xl bg-white border border-[#E7ECF0] shadow-xs hover:shadow-md transition-all active:scale-[0.99] space-y-2.5"
    >
      <div className="flex gap-3">
        <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-[#EBF3F8]">
          <img
            src={coverUrl}
            alt={item.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {item.isOnAir && (
            <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-[#F4A340] text-slate-950 text-[9px] font-black shadow-xs">
              LIVE
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between gap-1 py-0.5">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${tripBadgeClass}`}
              >
                {formatTripTypeLabel(item.tripType)}
              </span>
              {item.isAllowAddon && (
                <span className="px-2 py-0.5 rounded-full bg-[#EBF3F8] text-[#2878A5] text-[9px] font-bold">
                  + Addon
                </span>
              )}
            </div>

            <h3 className="text-xs font-extrabold text-[#172B3A] line-clamp-2 leading-snug">
              {item.name}
            </h3>

            {resolvedSummary && (
              <p className="text-[11px] text-[#7B8794] line-clamp-1 leading-snug">
                {resolvedSummary}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 text-[10px] text-[#7B8794] flex-wrap">
            <span className="inline-flex items-center gap-1 truncate max-w-full">
              <MapPin className="w-3 h-3 text-[#F4A340] shrink-0" />
              <span className="truncate">{locationLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1 shrink-0 font-semibold text-[#172B3A]">
              <Clock className="w-3 h-3 text-[#2878A5] shrink-0" />
              {item.dayDuration} Hari
            </span>
            <span className="inline-flex items-center gap-1 shrink-0 font-semibold text-[#172B3A]">
              <Users className="w-3 h-3 text-[#2E9D70] shrink-0" />
              {item.seatCapacity} Kursi
            </span>
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-[#E7ECF0] flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span className="text-[10px] text-[#7B8794] shrink-0">
            Mulai dari
          </span>
          <span className="text-xs font-black text-[#123B5D] truncate">
            {formatRupiah(item.startPrice)}
          </span>
        </div>

        <span className="text-[11px] font-bold text-[#2878A5] shrink-0">
          Lihat Detail →
        </span>
      </div>
    </Link>
  );
}

export function EventDetailCardSkeleton() {
  return (
    <div className="p-2.5 rounded-2xl border border-[#E7ECF0] bg-white space-y-2.5">
      <div className="flex gap-3">
        <Skeleton className="w-24 h-24 rounded-xl shrink-0 bg-[#E7ECF0]" />
        <div className="flex-1 space-y-2 py-0.5">
          <Skeleton className="h-3.5 w-20 rounded-full bg-[#E7ECF0]" />
          <Skeleton className="h-4 w-full bg-[#E7ECF0]" />
          <Skeleton className="h-3 w-4/5 bg-[#E7ECF0]" />
          <Skeleton className="h-3 w-2/3 bg-[#E7ECF0]" />
        </div>
      </div>
      <div className="pt-2 border-t border-[#E7ECF0] flex items-center justify-between">
        <Skeleton className="h-4 w-28 bg-[#E7ECF0]" />
        <Skeleton className="h-3.5 w-20 bg-[#E7ECF0]" />
      </div>
    </div>
  );
}
