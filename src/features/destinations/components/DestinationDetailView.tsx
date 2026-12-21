import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Compass,
  ExternalLink,
  Images,
  MapPin,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MediaLightbox } from "@/components/shared";
import { useDestinationDetail } from "@/features/destinations/hooks/destination.hook";
import { useDepartureList } from "@/features/events/hooks/event.hook";
import {
  DepartureCard,
  DepartureCardSkeleton,
} from "@/features/events/components/DepartureCard";
import {
  formatShortDate,
  formatUrlServer,
  getInitials,
  openExternalMaps,
} from "@/utils/helper";
import { BRAND_NAME } from "@/utils/config";
import { sanitizeHtml } from "@/utils/sanitizeHtml";

const FALLBACK_GALLERY =
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80";

interface DestinationDetailViewProps {
  destinationId: string;
}

export function DestinationDetailView({
  destinationId,
}: DestinationDetailViewProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const {
    data: destRes,
    isLoading,
    isError,
    refetch,
  } = useDestinationDetail(destinationId);
  const destination = destRes?.data;

  const {
    data: departuresRes,
    isLoading: isDeparturesLoading,
  } = useDepartureList(
    {
      page: 1,
      limit: 5,
      destination: destinationId,
      onlyPublic: true,
      preset: "newest",
    },
    { enabled: Boolean(destinationId) },
  );
  const latestDepartures = departuresRes?.data ?? [];
  const totalDepartures =
    departuresRes?.meta?.total ?? latestDepartures.length;

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: destination?.displayName || `Destinasi ${BRAND_NAME}`,
          url: shareUrl,
        });
        return;
      } catch {
        // fallback clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Link destinasi disalin!");
    } catch {
      toast.info("Salin URL di browser untuk membagikan.");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 pb-10">
        <Skeleton className="h-72 w-full bg-[#E7ECF0]" />
        <div className="px-4 space-y-3">
          <Skeleton className="h-6 w-3/4 bg-[#E7ECF0]" />
          <Skeleton className="h-24 w-full rounded-2xl bg-[#E7ECF0]" />
          <Skeleton className="h-44 w-full rounded-2xl bg-[#E7ECF0]" />
        </div>
      </div>
    );
  }

  if (isError || !destination) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm font-bold text-[#D9534F]">
          Destinasi tidak ditemukan atau gagal dimuat.
        </p>
        <div className="flex justify-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => refetch()}
            className="rounded-xl bg-[#123B5D] text-white text-xs"
          >
            Muat Ulang
          </Button>
          <Link to="/destinations">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-xl border-[#E7ECF0] text-xs"
            >
              Ke Daftar Destinasi
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const rawGallery = Array.isArray(destination.gallery)
    ? destination.gallery.filter((g): g is string => Boolean(g))
    : [];
  const galleryImages =
    rawGallery.length > 0
      ? rawGallery.map((url, idx) => ({
          url: formatUrlServer(url),
          title: `${destination.displayName} (${idx + 1})`,
        }))
      : [{ url: FALLBACK_GALLERY, title: destination.displayName }];

  const safeSlideIndex = Math.min(activeSlide, galleryImages.length - 1);
  const currentHero = galleryImages[safeSlideIndex];

  const regencyName =
    destination.regency?.altName || destination.regency?.name;
  const provinceName =
    destination.province?.altName || destination.province?.name;
  const regionLabel = [regencyName, provinceName].filter(Boolean).join(", ");
  const creatorName =
    destination.creator?.profile?.displayName || `Tim Kurasi ${BRAND_NAME}`;
  const creatorAvatar = formatUrlServer(
    destination.creator?.profile?.avatarUrl,
  );

  return (
    <div className="bg-[#F7F9FC] pb-8 space-y-5">
      {/* Hero Gallery Showcase */}
      <div className="space-y-2.5">
        <div className="relative h-76 w-full bg-[#123B5D] overflow-hidden">
          <img
            src={currentHero.url}
            alt={destination.displayName}
            loading="lazy"
            decoding="async"
            onClick={() => setLightboxIndex(safeSlideIndex)}
            className="w-full h-full object-cover cursor-pointer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/40 pointer-events-none" />

          <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="h-9 w-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-[#172B3A] shadow-md"
              aria-label="Kembali"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              {galleryImages.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLightboxIndex(safeSlideIndex)}
                  className="inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-md text-white px-2.5 py-1 text-[11px] font-bold border border-white/20"
                >
                  <Images className="w-3.5 h-3.5 text-[#F4A340]" />
                  <span>
                    {safeSlideIndex + 1} / {galleryImages.length}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={handleShare}
                className="h-9 w-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-[#172B3A] shadow-md"
                aria-label="Bagikan"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="absolute bottom-4 left-4 right-4 space-y-1.5">
            {regionLabel && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-xs px-2.5 py-0.5 text-[10px] font-bold text-[#123B5D]">
                <MapPin className="w-3 h-3 text-[#F4A340]" />
                {regionLabel}
              </span>
            )}
            <h1 className="text-xl font-extrabold text-white leading-snug drop-shadow-md">
              {destination.displayName}
            </h1>
          </div>
        </div>

        {galleryImages.length > 1 && (
          <div className="px-4 flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {galleryImages.map((img, idx) => (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                onClick={() => setActiveSlide(idx)}
                className={`h-14 w-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                  idx === safeSlideIndex
                    ? "border-[#2878A5] ring-2 ring-[#2878A5]/25"
                    : "border-transparent opacity-70"
                }`}
              >
                <img
                  src={img.url}
                  alt={img.title || destination.displayName}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <MediaLightbox
        images={galleryImages}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
        fallbackTitle={destination.displayName}
      />

      <div className="px-4 space-y-5">
        {/* Creator & Location Card */}
        <div className="p-4 rounded-2xl bg-white border border-[#E7ECF0] shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E7ECF0]">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar className="border border-[#E7ECF0]">
                {creatorAvatar && (
                  <AvatarImage src={creatorAvatar} alt={creatorName} />
                )}
                <AvatarFallback className="bg-[#EBF3F8] text-[#123B5D] text-xs font-bold">
                  {getInitials(creatorName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#172B3A] truncate">
                  {creatorName}
                </p>
                <p className="text-[10px] text-[#7B8794]">
                  Kontributor • {formatShortDate(destination.createdAt)}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#F4A340] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#172B3A]">
                  {regionLabel || "Indonesia"}
                </p>
                {destination.addressName && (
                  <p className="text-[11px] text-[#7B8794] leading-relaxed">
                    {destination.addressName}
                  </p>
                )}
              </div>
            </div>

            {(destination.coordinates || destination.addressName) && (
              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] font-mono text-[#7B8794] truncate max-w-[55%]">
                  {destination.coordinates || "-"}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    openExternalMaps(
                      destination.coordinates,
                      `${destination.displayName} ${destination.addressName || ""}`,
                    )
                  }
                  className="h-8 px-3 rounded-xl border-[#E7ECF0] text-[11px] font-bold text-[#123B5D] gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  Buka Peta
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Rich Editorial Content */}
        {destination.content && (
          <div className="space-y-2">
            <h2 className="text-xs font-bold text-[#123B5D] uppercase tracking-wider flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-[#2878A5]" />
              Mengenal Destinasi
            </h2>
            <div
              className="p-4 rounded-2xl bg-white border border-[#E7ECF0] text-[#172B3A] leading-relaxed text-xs overflow-hidden shadow-xs space-y-2 [&_h1]:text-base [&_h1]:font-extrabold [&_h1]:text-[#172B3A] [&_h2]:text-sm [&_h2]:font-bold [&_h2]:text-[#123B5D] [&_p]:text-[#172B3A] [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4 [&_li]:text-[#172B3A] [&_a]:text-[#2878A5] [&_a]:underline [&_img]:rounded-xl [&_img]:my-2"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(destination.content) }}
            />
          </div>
        )}

        {/* 5 Latest Departures for this Destination */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold text-[#123B5D] uppercase tracking-wider flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-[#2878A5]" />
              Jadwal Trip Terbaru
            </h2>
            <span className="text-[10px] font-bold text-[#2878A5] bg-[#EBF3F8] px-2 py-0.5 rounded-full">
              {totalDepartures} Jadwal
            </span>
          </div>

          {isDeparturesLoading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 3 }).map((_, idx) => (
                <DepartureCardSkeleton key={idx} variant="compact" />
              ))}
            </div>
          ) : latestDepartures.length === 0 ? (
            <div className="p-5 text-center rounded-2xl bg-white border border-dashed border-[#E7ECF0] text-xs text-[#7B8794]">
              Belum ada jadwal keberangkatan yang tersedia untuk destinasi ini.
            </div>
          ) : (
            <div className="space-y-2.5">
              {latestDepartures.slice(0, 5).map((dep) => (
                <DepartureCard key={dep.id} item={dep} variant="compact" />
              ))}
            </div>
          )}

          <Link
            to="/events"
            search={{ destination: destination.id }}
            className="block"
          >
            <Button
              type="button"
              variant="outline"
              className="w-full h-10 rounded-xl border-[#123B5D]/25 bg-white text-xs font-bold text-[#123B5D] hover:bg-[#EBF3F8] gap-1.5"
            >
              <span>Tampilkan Lebih Banyak Jadwal</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
