import { Link } from "@tanstack/react-router";
import { Images, MapPin } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import type { DestinationItem } from "@/features/destinations/interface/destination.type";
import { formatUrlServer, getInitials } from "@/utils/helper";

const FALLBACK_DESTINATION_IMAGE =
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80";

interface DestinationCardProps {
  item: DestinationItem;
  variant?: "default" | "compact";
}

export function DestinationCard({
  item,
  variant = "default",
}: DestinationCardProps) {
  const galleryUrls = Array.isArray(item.gallery)
    ? item.gallery.filter((g): g is string => Boolean(g && typeof g === "string"))
    : [];
  const thumbnailUrl = galleryUrls[0]
    ? formatUrlServer(galleryUrls[0])
    : FALLBACK_DESTINATION_IMAGE;

  const regencyName = item.regency?.altName || item.regency?.name;
  const provinceName = item.province?.altName || item.province?.name;
  const locationLabel = [regencyName, provinceName].filter(Boolean).join(", ");

  const creatorName = item.creator?.profile?.displayName || "Tim AyoTrip";
  const creatorAvatar = formatUrlServer(item.creator?.profile?.avatarUrl);

  const isCompact = variant === "compact";

  return (
    <Link
      to="/destinations/$destinationId"
      params={{ destinationId: item.id }}
      className={`group block bg-white rounded-2xl border border-[#E7ECF0] overflow-hidden shadow-xs hover:shadow-md transition-all active:scale-[0.99] ${
        isCompact ? "w-[225px] shrink-0" : "w-full"
      }`}
    >
      {/* Prominent Thumbnail */}
      <div
        className={`relative w-full overflow-hidden bg-[#EBF3F8] ${
          isCompact ? "h-40" : "aspect-[4/3]"
        }`}
      >
        <img
          src={thumbnailUrl}
          alt={item.displayName}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {galleryUrls.length > 1 && (
          <div className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-md text-white px-2 py-0.5 text-[10px] font-bold border border-white/15">
            <Images className="w-3 h-3 text-[#F4A340]" />
            <span>{galleryUrls.length}</span>
          </div>
        )}

        <div className="absolute bottom-2.5 left-3 right-3 space-y-1">
          {locationLabel && (
            <div className="inline-flex items-center gap-1 max-w-full rounded-full bg-white/90 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold text-[#123B5D]">
              <MapPin className="w-3 h-3 text-[#F4A340] shrink-0" />
              <span className="truncate">{locationLabel}</span>
            </div>
          )}
          <h3 className="text-sm font-extrabold text-white leading-snug line-clamp-2 drop-shadow-xs">
            {item.displayName}
          </h3>
        </div>
      </div>

      {/* Creator Footer */}
      <div className="px-3 py-2.5 flex items-center justify-between gap-2 bg-white">
        <div className="flex items-center gap-2 min-w-0">
          <Avatar size="sm" className="border border-[#E7ECF0]">
            {creatorAvatar && (
              <AvatarImage src={creatorAvatar} alt={creatorName} />
            )}
            <AvatarFallback className="bg-[#EBF3F8] text-[#123B5D] text-[10px] font-bold">
              {getInitials(creatorName)}
            </AvatarFallback>
          </Avatar>
          <span className="text-[11px] font-semibold text-[#172B3A] truncate">
            {creatorName}
          </span>
        </div>

        <span className="text-[10px] font-bold text-[#2878A5] shrink-0">
          Jelajahi →
        </span>
      </div>
    </Link>
  );
}

export function DestinationCardSkeleton({
  variant = "default",
}: {
  variant?: "default" | "compact";
}) {
  const isCompact = variant === "compact";
  return (
    <div
      className={`rounded-2xl border border-[#E7ECF0] bg-white overflow-hidden ${
        isCompact ? "w-[225px] shrink-0" : "w-full"
      }`}
    >
      <Skeleton
        className={`w-full bg-[#E7ECF0] ${isCompact ? "h-40" : "aspect-[4/3]"}`}
      />
      <div className="p-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Skeleton className="h-6 w-6 rounded-full bg-[#E7ECF0]" />
          <Skeleton className="h-3 w-24 bg-[#E7ECF0]" />
        </div>
        <Skeleton className="h-3 w-14 bg-[#E7ECF0]" />
      </div>
    </div>
  );
}
