import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bookmark,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  Heart,
  Images,
  MapPin,
  PackagePlus,
  Play,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useEventAttributes,
  useEventCollections,
  useEventDepartures,
  useEventDetail,
  useLikedEventIds,
  useToggleEventLike,
} from "@/features/events/hooks/event.hook";
import { SaveToCollectionSheet } from "@/features/events/components/SaveToCollectionSheet";
import type {
  EventDepartureListResponse,
  EventGalleryItem,
} from "@/features/events/interface/event.type";
import {
  formatEventDateRange,
  formatTripTypeLabel,
  getAttributeLabel,
  getEventCoverImage,
  isVideoGalleryItem,
} from "@/features/events/components/event.utils";
import { CreateOrderSheet } from "@/features/orders/components/CreateOrderSheet";
import { BRAND_NAME } from "@/utils/config";
import { openExternalMaps, stripHtml } from "@/utils/helper";
import { sanitizeHtml } from "@/utils/sanitizeHtml";
import { hasValidAuthSession } from "@/utils/token";

interface EventDetailViewProps {
  eventId: string;
}

export function EventDetailView({ eventId }: EventDetailViewProps) {
  const navigate = useNavigate();
  const isLoggedIn = hasValidAuthSession();

  const [selectedDepartureId, setSelectedDepartureId] = useState<string | null>(
    null,
  );
  const [isOrderSheetOpen, setIsOrderSheetOpen] = useState(false);
  const [isCollectionSheetOpen, setIsCollectionSheetOpen] = useState(false);
  const [optimisticLike, setOptimisticLike] = useState<{
    isLiked: boolean;
    count: number;
  } | null>(null);
  const galleryScrollRef = useRef<HTMLDivElement | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const {
    data: eventRes,
    isLoading: isEventLoading,
    isError: isEventError,
    error: eventError,
    refetch: refetchEvent,
  } = useEventDetail(eventId);

  const { data: likedIdsRes } = useLikedEventIds({ enabled: isLoggedIn });
  const { data: collectionsRes } = useEventCollections(
    { page: 1, limit: 50, eventId },
    { enabled: isLoggedIn },
  );
  const toggleLikeMutation = useToggleEventLike();

  const { data: departuresRes, isLoading: isDeparturesLoading } =
    useEventDepartures(eventId);

  const { data: attributesRes } = useEventAttributes();

  const event = eventRes?.data;

  const attrLookup = useMemo(() => {
    const map = new Map<string, string>();
    for (const attr of attributesRes?.data || []) {
      map.set(String(attr.id), attr.name);
    }
    return map;
  }, [attributesRes?.data]);

  const departures: EventDepartureListResponse[] = useMemo(() => {
    const fromEndpoint = departuresRes?.data;
    if (Array.isArray(fromEndpoint) && fromEndpoint.length > 0) {
      return fromEndpoint;
    }
    if (Array.isArray(event?.eventDepartures)) {
      return event.eventDepartures;
    }
    return [];
  }, [departuresRes?.data, event?.eventDepartures]);

  const activeDeparture = useMemo(() => {
    if (departures.length === 0) return null;
    if (selectedDepartureId) {
      const matched = departures.find((d) => d.id === selectedDepartureId);
      if (matched) return matched;
    }
    return (
      departures.find((d) => d.isActive && !d.isFull && d.seatAvailable > 0) ||
      departures[0]
    );
  }, [departures, selectedDepartureId]);

  const likedIds = likedIdsRes?.data?.eventIds;
  const serverIsLiked = isLoggedIn
    ? Array.isArray(likedIds)
      ? likedIds.includes(eventId)
      : Boolean(event?.isLiked)
    : false;
  const isLiked = optimisticLike?.isLiked ?? serverIsLiked;
  const likedCount = optimisticLike?.count ?? (event?.liked ?? 0);

  const collections = collectionsRes?.data;
  const isSaved = isLoggedIn
    ? Array.isArray(collections)
      ? collections.some(
          (c) => c.containsEvent || c.eventIds?.includes(eventId),
        )
      : Boolean(event?.isSaved)
    : false;

  const handleToggleLike = async () => {
    if (!event) return;
    if (!hasValidAuthSession()) {
      toast.warning("Login Diperlukan", {
        description: "Silakan masuk untuk menyukai event ini.",
      });
      navigate({
        to: "/login",
        search: { redirect: `/events/${eventId}` },
      });
      return;
    }
    if (toggleLikeMutation.isPending) return;

    const nextLiked = !isLiked;
    const nextCount = Math.max(0, likedCount + (nextLiked ? 1 : -1));
    setOptimisticLike({ isLiked: nextLiked, count: nextCount });
    try {
      const res = await toggleLikeMutation.mutateAsync({
        eventId: event.id,
        action: nextLiked ? "like" : "unlike",
      });
      setOptimisticLike({
        isLiked: res.data.isLiked,
        count: res.data.liked,
      });
    } catch {
      setOptimisticLike(null);
    }
  };

  const handleOpenSaveSheet = () => {
    if (!hasValidAuthSession()) {
      toast.warning("Login Diperlukan", {
        description: "Silakan masuk untuk menyimpan event ke koleksi.",
      });
      navigate({
        to: "/login",
        search: { redirect: `/events/${eventId}` },
      });
      return;
    }
    setIsCollectionSheetOpen(true);
  };

  const handleShare = () => {
    if (!event) return;
    const url = window.location.href;
    if (navigator.share) {
      navigator
        .share({
          title: event.name,
          text: `Lihat event ${event.name} oleh ${event.provider.brandName} di ${BRAND_NAME}!`,
          url,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      toast.info("Tautan event disalin ke clipboard!");
    }
  };

  const isProviderUnavailable =
    event?.provider?.isActive === false || event?.provider?.isBanned === true;

  const handleBookClick = () => {
    if (!hasValidAuthSession()) {
      toast.warning("Login Diperlukan", {
        description:
          "Silakan masuk terlebih dahulu untuk memesan kursi perjalanan.",
      });
      navigate({
        to: "/login",
        search: { redirect: `/events/${eventId}` },
      });
      return;
    }

    if (isProviderUnavailable) {
      toast.error("Mitra Penyelenggara Tidak Aktif", {
        description:
          "Event ini sementara tidak dapat dipesan karena mitra penyelenggara sedang nonaktif.",
      });
      return;
    }

    if (!activeDeparture) {
      toast.error("Jadwal keberangkatan belum tersedia untuk event ini.");
      return;
    }

    if (
      !activeDeparture.isActive ||
      activeDeparture.isFull ||
      activeDeparture.seatAvailable <= 0
    ) {
      toast.error("Pilih jadwal keberangkatan yang masih aktif dan tersedia.");
      return;
    }

    setIsOrderSheetOpen(true);
  };

  if (isEventLoading) {
    return (
      <div className="p-4 space-y-4 bg-[#F7F9FC]">
        <Skeleton className="h-64 w-full rounded-3xl bg-[#E7ECF0]" />
        <Skeleton className="h-6 w-3/4 bg-[#E7ECF0]" />
        <Skeleton className="h-4 w-1/2 bg-[#E7ECF0]" />
        <Skeleton className="h-28 w-full rounded-2xl bg-[#E7ECF0]" />
      </div>
    );
  }

  if (isEventError || !event) {
    return (
      <div className="p-6 text-center space-y-4 bg-[#F7F9FC]">
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-[#D9534F] space-y-1">
          <p className="font-bold text-sm">Gagal memuat detail event</p>
          <p className="text-xs">
            {(eventError as Error)?.message || "Event tidak ditemukan"}
          </p>
        </div>
        <div className="flex justify-center gap-2">
          <Button
            onClick={() => refetchEvent()}
            className="bg-[#F4A340] text-slate-950 font-bold text-xs rounded-xl"
          >
            Muat Ulang
          </Button>
          <Link to="/">
            <Button
              variant="outline"
              className="text-xs rounded-xl border-[#E7ECF0]"
            >
              Kembali ke Beranda
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const coverImage = getEventCoverImage(event);
  const gallerySlides: EventGalleryItem[] =
    Array.isArray(event.gallery) && event.gallery.length > 0
      ? event.gallery.filter((item) => Boolean(item && item.url))
      : [{ url: coverImage, title: event.name, filename: "" }];

  const handleSlideTo = (index: number) => {
    setActiveSlide(index);
    const el = galleryScrollRef.current;
    if (el) {
      el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
    }
  };

  const activePrice = activeDeparture
    ? Number(activeDeparture.price)
    : Number(event.startPrice);
  const canBookSelected = Boolean(
    !isProviderUnavailable &&
      activeDeparture &&
      activeDeparture.isActive &&
      !activeDeparture.isFull &&
      activeDeparture.seatAvailable > 0,
  );
  const resolvedSummary = event.summary?.trim() || stripHtml(event.description);
  const sanitizedDescription = sanitizeHtml(event.description);
  const sanitizedDestinationContent = sanitizeHtml(event.destination?.content);

  return (
    <div className="space-y-5 pb-28 bg-[#F7F9FC]">
      {/* Hero Cover Gallery */}
      <div className="space-y-2.5">
        <div className="relative h-80 w-full bg-[#123B5D] overflow-hidden">
          <div
            ref={galleryScrollRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              if (el.clientWidth > 0) {
                const idx = Math.round(el.scrollLeft / el.clientWidth);
                if (idx !== activeSlide) setActiveSlide(idx);
              }
            }}
            className="flex h-full w-full overflow-x-auto snap-x snap-mandatory scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {gallerySlides.map((slide, idx) => {
              const isVideo = isVideoGalleryItem(slide);
              return (
                <div
                  key={`${slide.url}-${idx}`}
                  className="relative w-full h-80 shrink-0 snap-center"
                >
                  {isVideo ? (
                    <video
                      src={slide.url}
                      controls
                      playsInline
                      muted
                      className="w-full h-full object-cover bg-black"
                    />
                  ) : (
                    <img
                      src={slide.url}
                      alt={slide.title || event.name}
                      loading="lazy"
                      decoding="async"
                      onClick={() => setLightboxIndex(idx)}
                      className="w-full h-full object-cover cursor-pointer"
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/45 pointer-events-none" />

          {gallerySlides.length > 1 && (
            <button
              type="button"
              onClick={() => setLightboxIndex(activeSlide)}
              className="absolute top-16 right-4 z-10 inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-md text-white px-2.5 py-1 text-[10px] font-bold border border-white/20"
            >
              <Images className="w-3 h-3 text-[#F4A340]" />
              <span>
                {activeSlide + 1} / {gallerySlides.length}
              </span>
            </button>
          )}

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
            <button
              type="button"
              onClick={handleShare}
              className="h-9 w-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-[#172B3A] shadow-md"
              aria-label="Bagikan"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleOpenSaveSheet}
              className={`h-9 w-9 rounded-full backdrop-blur-md flex items-center justify-center shadow-md ${
                isSaved
                  ? "bg-[#123B5D] text-white"
                  : "bg-white/90 text-[#172B3A]"
              }`}
              aria-label="Simpan ke koleksi"
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? "fill-white" : ""}`} />
            </button>
            <button
              type="button"
              disabled={toggleLikeMutation.isPending}
              onClick={() => void handleToggleLike()}
              className={`h-9 px-2.5 rounded-full backdrop-blur-md flex items-center justify-center gap-1 shadow-md text-[11px] font-bold ${
                isLiked
                  ? "bg-[#D9534F] text-white"
                  : "bg-white/90 text-[#172B3A]"
              }`}
              aria-label="Sukai event"
            >
              <Heart className={`w-4 h-4 ${isLiked ? "fill-white" : ""}`} />
              <span>{likedCount}</span>
            </button>
          </div>
        </div>

        <div className="absolute bottom-4 left-4 right-4 space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            {event.isOnAir ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F4A340] text-slate-950 font-black text-[10px]">
                ON AIR (LIVE)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/90 text-[#123B5D] font-bold text-[10px]">
                SEGERA HADIR
              </span>
            )}

            <Badge className="bg-[#123B5D] text-white border-none text-[10px] font-bold">
              {formatTripTypeLabel(event.tripType)}
            </Badge>

            {event.isAllowAddon && (
              <Badge className="bg-[#2878A5] text-white border-none text-[10px]">
                + Addon Tersedia
              </Badge>
            )}
          </div>

          <h1 className="text-xl font-extrabold text-white leading-snug drop-shadow-md">
            {event.name}
          </h1>
        </div>
      </div>

        {gallerySlides.length > 1 && (
          <div className="px-4 flex gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {gallerySlides.map((thumb, idx) => {
              const isVideo = isVideoGalleryItem(thumb);
              return (
                <button
                  key={`thumb-${thumb.url}-${idx}`}
                  type="button"
                  onClick={() => handleSlideTo(idx)}
                  className={`relative h-14 w-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                    idx === activeSlide
                      ? "border-[#2878A5] ring-2 ring-[#2878A5]/25"
                      : "border-transparent opacity-70"
                  }`}
                >
                  {isVideo ? (
                    <>
                      <video
                        src={thumb.url}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover bg-black"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <Play className="w-3.5 h-3.5 text-white fill-white" />
                      </span>
                    </>
                  ) : (
                    <img
                      src={thumb.url}
                      alt={thumb.title || event.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {lightboxIndex !== null && gallerySlides[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="flex items-center justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0 pr-3">
              <p className="text-sm font-bold truncate">
                {gallerySlides[lightboxIndex].title || event.name}
              </p>
              <p className="text-[11px] text-white/60">
                {lightboxIndex + 1} / {gallerySlides.length}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="h-9 w-9 rounded-full bg-white/15 flex items-center justify-center text-white shrink-0"
              aria-label="Tutup galeri"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center my-4 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            {gallerySlides.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + gallerySlides.length) %
                      gallerySlides.length,
                  )
                }
                className="absolute left-1 z-10 h-9 w-9 rounded-full bg-black/60 text-white flex items-center justify-center border border-white/20"
                aria-label="Sebelumnya"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {isVideoGalleryItem(gallerySlides[lightboxIndex]) ? (
              <video
                key={gallerySlides[lightboxIndex].url}
                src={gallerySlides[lightboxIndex].url}
                controls
                autoPlay
                className="max-h-[75vh] max-w-full rounded-xl bg-black"
              />
            ) : (
              <img
                src={gallerySlides[lightboxIndex].url}
                alt={gallerySlides[lightboxIndex].title || event.name}
                className="max-h-[75vh] max-w-full object-contain rounded-xl"
              />
            )}

            {gallerySlides.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % gallerySlides.length)
                }
                className="absolute right-1 z-10 h-9 w-9 rounded-full bg-black/60 text-white flex items-center justify-center border border-white/20"
                aria-label="Berikutnya"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="px-4 space-y-5">
        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-3 bg-white border border-[#E7ECF0] rounded-2xl space-y-1 shadow-sm">
            <Clock className="w-4 h-4 text-[#2878A5] mx-auto" />
            <span className="text-[10px] text-[#7B8794] block">
              Durasi Trip
            </span>
            <span className="font-bold text-[#172B3A]">
              {event.dayDuration} Hari
            </span>
          </div>

          <div className="p-3 bg-white border border-[#E7ECF0] rounded-2xl space-y-1 shadow-sm">
            <Users className="w-4 h-4 text-[#F4A340] mx-auto" />
            <span className="text-[10px] text-[#7B8794] block">Kapasitas</span>
            <span className="font-bold text-[#172B3A]">
              {event.seatCapacity} Kursi
            </span>
          </div>

          <div className="p-3 bg-white border border-[#E7ECF0] rounded-2xl space-y-1 shadow-sm">
            <MapPin className="w-4 h-4 text-[#2E9D70] mx-auto" />
            <span className="text-[10px] text-[#7B8794] block">Wilayah</span>
            <span className="font-bold text-[#172B3A] truncate block">
              {event.destination?.regency?.name || "Nusantara"}
            </span>
          </div>
        </div>

        {/* Summary, Description & Tags */}
        <div className="space-y-3">
          {resolvedSummary && (
            <div className="p-4 rounded-2xl bg-white border border-[#E7ECF0] space-y-1.5 shadow-sm">
              <span className="text-[10px] font-bold text-[#123B5D] uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#2878A5]" />
                Ringkasan Kegiatan
              </span>
              <p className="text-xs text-[#172B3A] leading-relaxed font-medium">
                {resolvedSummary}
              </p>
            </div>
          )}

          {sanitizedDescription && (
            <div className="p-4 rounded-2xl bg-white border border-[#E7ECF0] space-y-2 shadow-sm">
              <span className="text-[10px] font-bold text-[#123B5D] uppercase tracking-wider flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-[#2878A5]" />
                Deskripsi Lengkap
              </span>
              <div
                className="text-xs text-[#172B3A] leading-relaxed space-y-2 overflow-hidden [&_h1]:text-sm [&_h1]:font-extrabold [&_h1]:text-[#172B3A] [&_h2]:text-xs [&_h2]:font-bold [&_h2]:text-[#123B5D] [&_p]:text-[#172B3A] [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4 [&_li]:text-[#172B3A] [&_a]:text-[#2878A5] [&_a]:underline [&_img]:rounded-xl [&_img]:my-2"
                dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
              />
            </div>
          )}

          {event.tag && event.tag.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {event.tag.map((t, idx) => (
                <span
                  key={idx}
                  className="text-[11px] text-[#172B3A] bg-white px-3 py-1 rounded-xl border border-[#E7ECF0]"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Provider */}
        <Link
          to="/travel-agents/$providerId"
          params={{ providerId: event.providerId || event.provider.id || "" }}
          className="block p-4 rounded-2xl bg-white border border-[#E7ECF0] space-y-3 shadow-sm hover:border-[#2878A5]/50 transition-colors"
        >
          <div className="flex items-center justify-between pb-2 border-b border-[#E7ECF0]">
            <span className="text-xs font-bold text-[#172B3A] uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#2E9D70]" />
              Penyelenggara Resmi
            </span>
            {isProviderUnavailable ? (
              <span className="text-[10px] font-bold text-[#D9534F] bg-rose-50 px-2 py-0.5 rounded-full border border-[#D9534F]/30">
                Mitra Nonaktif
              </span>
            ) : (
              <span className="text-[10px] font-bold text-[#2E9D70] bg-emerald-50 px-2 py-0.5 rounded-full border border-[#2E9D70]/30">
                Verified Partner
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {event.provider.logoUrl && (
                <img
                  src={event.provider.logoUrl}
                  alt={event.provider.brandName}
                  loading="lazy"
                  decoding="async"
                  className="w-12 h-12 rounded-xl object-cover border border-[#E7ECF0] shrink-0"
                />
              )}
              <div className="space-y-0.5 min-w-0">
                <h3 className="text-sm font-extrabold text-[#172B3A] truncate">
                  {event.provider.brandName}
                </h3>
                <p className="text-xs text-[#7B8794] truncate">
                  {event.provider.brandLegalName}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold text-[#2878A5] shrink-0">
              Lihat Profil →
            </span>
          </div>
        </Link>

        {/* Departures Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[#123B5D] uppercase tracking-wider flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-[#2878A5]" />
              Pilih Jadwal Keberangkatan
            </h3>
            <span className="text-[10px] text-[#2878A5] font-bold bg-[#EBF3F8] px-2 py-0.5 rounded-full">
              {departures.length} Jadwal
            </span>
          </div>

          {isDeparturesLoading && departures.length === 0 ? (
            <Skeleton className="h-24 w-full rounded-2xl bg-[#E7ECF0]" />
          ) : departures.length === 0 ? (
            <div className="p-5 text-center bg-white rounded-2xl border border-dashed border-[#E7ECF0] text-xs text-[#7B8794]">
              Belum ada jadwal keberangkatan yang dibuka untuk event ini.
            </div>
          ) : (
            <div className="space-y-2">
              {departures.map((dep) => {
                const isSelected = activeDeparture?.id === dep.id;
                const isClosed =
                  !dep.isActive || dep.isFull || dep.seatAvailable <= 0;

                return (
                  <button
                    key={dep.id}
                    type="button"
                    onClick={() => setSelectedDepartureId(dep.id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all ${
                      isSelected
                        ? "bg-[#EBF3F8] border-2 border-[#123B5D] shadow-sm"
                        : "bg-white border-[#E7ECF0] shadow-xs"
                    } ${isClosed ? "opacity-75" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-xs text-[#172B3A]">
                            {formatEventDateRange(dep.startDate, dep.endDate)}
                          </span>
                          {!dep.isActive ? (
                            <Badge
                              variant="secondary"
                              className="text-[9px]"
                            >
                              Tidak Aktif
                            </Badge>
                          ) : dep.isFull || dep.seatAvailable <= 0 ? (
                            <Badge className="bg-rose-50 text-[#D9534F] border border-[#D9534F]/30 text-[9px]">
                              Kursi Penuh
                            </Badge>
                          ) : (
                            <Badge className="bg-emerald-50 text-[#2E9D70] border border-[#2E9D70]/30 text-[9px]">
                              Tersedia
                            </Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-[#7B8794] flex items-center gap-2">
                          <span>{dep.duration} Hari</span>
                          <span>•</span>
                          <span className="text-[#172B3A] font-bold">
                            Sisa {dep.seatAvailable} Kursi
                          </span>
                          {dep.addons && dep.addons.length > 0 && (
                            <>
                              <span>•</span>
                              <span className="text-[#2878A5] font-semibold inline-flex items-center gap-0.5">
                                <PackagePlus className="w-3 h-3" />
                                {dep.addons.length} Addon
                              </span>
                            </>
                          )}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs font-black text-[#123B5D] block">
                          Rp {Number(dep.price).toLocaleString("id-ID")}
                        </span>
                        {isSelected && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#123B5D] mt-0.5">
                            <Check className="w-3 h-3" /> Dipilih
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Destination Info */}
        {event.destination && (
          <div className="p-4 rounded-2xl bg-white border border-[#E7ECF0] space-y-2.5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-[#123B5D] uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#F4A340]" />
                Lokasi Destinasi
              </h3>
              <Link
                to="/destinations/$destinationId"
                params={{
                  destinationId: event.destinationId || event.destination.id,
                }}
                className="text-[11px] font-bold text-[#2878A5] hover:underline"
              >
                Detail Destinasi →
              </Link>
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-[#172B3A]">
                {event.destination.displayName}
              </h4>
              <p className="text-xs text-[#7B8794]">
                {event.destination.addressName}
              </p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#E7ECF0]">
              <span className="text-[10px] font-mono text-[#7B8794]">
                {event.destination.coordinates}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  openExternalMaps(
                    event.destination?.coordinates,
                    event.destination?.displayName,
                  )
                }
                className="h-8 px-3 text-[10px] border-[#E7ECF0] text-[#123B5D] gap-1 rounded-xl font-bold"
              >
                <ExternalLink className="w-3 h-3" />
                Buka Peta
              </Button>
            </div>
          </div>
        )}

        {/* Rich Destination Content */}
        {sanitizedDestinationContent && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#123B5D] uppercase tracking-wider flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-[#2878A5]" />
              Panduan & Atraksi Wisata
            </h3>
            <div
              className="p-4 rounded-2xl bg-white border border-[#E7ECF0] text-[#172B3A] leading-relaxed text-xs overflow-hidden shadow-sm [&_h1]:text-[#172B3A] [&_h2]:text-[#123B5D] [&_p]:text-[#172B3A] [&_li]:text-[#172B3A] [&_a]:text-[#2878A5] [&_a]:underline"
              dangerouslySetInnerHTML={{ __html: sanitizedDestinationContent }}
            />
          </div>
        )}

        {/* Facilities Include & Exclude (Safe Object/String Rendering) */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[#123B5D] uppercase tracking-wider">
            Fasilitas Acara
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-[#2E9D70]/30 space-y-2">
              <span className="font-bold text-[#2E9D70] flex items-center gap-1.5 text-xs">
                <CheckCircle2 className="w-4 h-4 text-[#2E9D70]" />
                Sudah Termasuk:
              </span>
              {event.attributesInclude && event.attributesInclude.length > 0 ? (
                <ul className="space-y-1.5 text-[11px] text-[#172B3A]">
                  {event.attributesInclude.map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-[#2E9D70] font-bold">✓</span>
                      <span>{getAttributeLabel(item, attrLookup)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[11px] text-[#7B8794]">
                  Tidak ada catatan fasilitas include.
                </p>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-rose-50/60 border border-[#D9534F]/30 space-y-2">
              <span className="font-bold text-[#D9534F] flex items-center gap-1.5 text-xs">
                <XCircle className="w-4 h-4 text-[#D9534F]" />
                Belum Termasuk:
              </span>
              {event.attributesExclude && event.attributesExclude.length > 0 ? (
                <ul className="space-y-1.5 text-[11px] text-[#172B3A]">
                  {event.attributesExclude.map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-[#D9534F] font-bold">✕</span>
                      <span>{getAttributeLabel(item, attrLookup)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[11px] text-[#7B8794]">
                  Tidak ada catatan fasilitas exclude.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-16 left-0 right-0 z-30 max-w-md mx-auto bg-white/95 backdrop-blur-xl border-t border-[#E7ECF0] px-4 py-3 flex items-center justify-between shadow-lg">
        <div>
          <span className="text-[10px] text-[#7B8794] block uppercase tracking-wider">
            {activeDeparture ? "Harga Jadwal Dipilih" : "Mulai dari"}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-base font-black text-[#123B5D]">
              Rp {activePrice.toLocaleString("id-ID")}
            </span>
            <span className="text-[10px] text-[#7B8794]">/ kursi</span>
          </div>
        </div>

        <Button
          type="button"
          disabled={(departures.length > 0 && !canBookSelected) || isProviderUnavailable}
          onClick={handleBookClick}
          className="bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-black text-xs h-11 px-5 rounded-xl shadow-md"
        >
          {isProviderUnavailable
            ? "Mitra Nonaktif"
            : departures.length === 0
              ? "Jadwal Belum Dibuka"
              : !canBookSelected
                ? "Jadwal Tidak Tersedia"
                : "Pesan Kursi"}
        </Button>
      </div>

      {/* Create Order Bottom Sheet */}
      {activeDeparture && (
        <CreateOrderSheet
          open={isOrderSheetOpen}
          onOpenChange={setIsOrderSheetOpen}
          eventName={event.name}
          providerId={event.providerId}
          providerName={event.provider.brandName}
          departure={activeDeparture}
          onOrderCreated={(createdOrder) => {
            navigate({
              to: "/orders/$orderId",
              params: { orderId: createdOrder.id },
              search: { autoCheckout: true },
            });
          }}
        />
      )}

      {/* Save to Collection Bottom Sheet */}
      <SaveToCollectionSheet
        open={isCollectionSheetOpen}
        onOpenChange={setIsCollectionSheetOpen}
        eventId={event.id}
        eventName={event.name}
      />
    </div>
  );
}
