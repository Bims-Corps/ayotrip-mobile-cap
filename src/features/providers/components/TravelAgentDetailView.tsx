import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CalendarDays,
  Camera,
  Compass,
  ExternalLink,
  Globe,
  Images,
  Mail,
  MapPin,
  MessageCircle,
  Search,
  Share2,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InfiniteScrollTrigger, MediaLightbox } from "@/components/shared";
import { DepartureCatalogView } from "@/features/events/components/DepartureCatalogView";
import {
  DepartureActiveFilterChips,
  DepartureFilterSheet,
} from "@/features/events/components/DepartureFilterSheet";
import {
  EventDetailCard,
  EventDetailCardSkeleton,
} from "@/features/events/components/EventDetailCard";
import {
  buildDepartureSearchParams,
  type DepartureSearchParams,
  parseDepartureSearchParams,
} from "@/features/events/components/EventFilterControls";
import { useInfiniteEventList } from "@/features/events/hooks/event.hook";
import { useProviderDetail } from "@/features/providers/hooks/provider.hook";
import type {
  ProviderPublicDetail,
  SocialMediaItem,
} from "@/features/providers/interface/provider.type";
import {
  formatShortDate,
  formatUrlServer,
  getInitials,
  openExternalMaps,
  sanitizeExternalUrl,
} from "@/utils/helper";
import { BRAND_NAME } from "@/utils/config";

export type TravelAgentDetailTab = "events" | "departures" | "gallery";

export interface TravelAgentDetailSearchParams extends DepartureSearchParams {
  tab?: TravelAgentDetailTab;
}

export function parseTravelAgentDetailSearchParams(
  raw: Record<string, unknown>,
): TravelAgentDetailSearchParams {
  const base = parseDepartureSearchParams(raw);
  const validTabs: TravelAgentDetailTab[] = ["events", "departures", "gallery"];
  const tab =
    typeof raw.tab === "string" &&
    validTabs.includes(raw.tab as TravelAgentDetailTab) &&
    raw.tab !== "events"
      ? (raw.tab as TravelAgentDetailTab)
      : undefined;

  return {
    ...base,
    ...(tab ? { tab } : {}),
  };
}

function buildTravelAgentDetailSearchParams(
  tab: TravelAgentDetailTab,
  filters: DepartureSearchParams,
): TravelAgentDetailSearchParams {
  const cleanFilters = buildDepartureSearchParams(filters);
  return {
    ...(tab !== "events" ? { tab } : {}),
    ...cleanFilters,
  };
}

interface NormalizedSocialLink {
  label: string;
  href: string;
  platformKey: string;
}

function normalizeSocialUrl(platformKey: string, rawVal: string): string {
  const val = rawVal.trim();
  if (!val) return "";
  if (val.startsWith("http://") || val.startsWith("https://")) {
    return sanitizeExternalUrl(val) || "";
  }

  const key = platformKey.toLowerCase();
  const cleanHandle = val.replace(/^@/, "");
  let candidate = "";
  if (key.includes("instagram") || key === "ig") {
    candidate = `https://instagram.com/${cleanHandle}`;
  } else if (key.includes("tiktok")) {
    candidate = `https://tiktok.com/@${cleanHandle}`;
  } else if (key.includes("facebook") || key === "fb") {
    candidate = `https://facebook.com/${cleanHandle}`;
  } else if (key.includes("whatsapp") || key === "wa") {
    const digits = val.replace(/\D/g, "");
    candidate = `https://wa.me/${digits.startsWith("0") ? `62${digits.slice(1)}` : digits}`;
  } else if (key.includes("email") || val.includes("@")) {
    candidate = val.startsWith("mailto:") ? val : `mailto:${val}`;
  } else if (!/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(val)) {
    candidate = `https://${val}`;
  } else {
    candidate = val;
  }

  return sanitizeExternalUrl(candidate) || "";
}

function extractSocialLinks(
  raw: ProviderPublicDetail["socialMedia"],
): NormalizedSocialLink[] {
  if (!raw) return [];
  const results: NormalizedSocialLink[] = [];

  if (Array.isArray(raw)) {
    raw.forEach((item: SocialMediaItem) => {
      if (!item || typeof item !== "object") return;
      const platform = item.platform || item.type || item.name || "Website";
      const target = item.url || item.value || item.handle || item.username || "";
      const href = normalizeSocialUrl(platform, target);
      if (href) {
        results.push({
          label: item.handle || item.username || platform,
          href,
          platformKey: platform.toLowerCase(),
        });
      }
    });
    return results;
  }

  if (typeof raw === "object") {
    Object.entries(raw).forEach(([key, val]) => {
      if (!val || typeof val !== "string" || !val.trim()) return;
      const href = normalizeSocialUrl(key, val);
      if (href) {
        results.push({
          label: key.charAt(0).toUpperCase() + key.slice(1),
          href,
          platformKey: key.toLowerCase(),
        });
      }
    });
  }

  return results;
}

function renderSocialIcon(platformKey: string) {
  if (platformKey.includes("instagram") || platformKey === "ig") {
    return <Camera className="w-3.5 h-3.5 text-pink-600" />;
  }
  if (platformKey.includes("whatsapp") || platformKey === "wa") {
    return <MessageCircle className="w-3.5 h-3.5 text-[#2E9D70]" />;
  }
  if (platformKey.includes("email")) {
    return <Mail className="w-3.5 h-3.5 text-[#2878A5]" />;
  }
  return <Globe className="w-3.5 h-3.5 text-[#2878A5]" />;
}

interface ProviderGalleryTabProps {
  brandName: string;
  rawGallery?: ProviderPublicDetail["gallery"];
}

function ProviderGalleryTab({
  brandName,
  rawGallery,
}: ProviderGalleryTabProps) {
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const galleryImages = useMemo(() => {
    if (!Array.isArray(rawGallery)) return [];
    return rawGallery
      .map((item, idx) => {
        if (typeof item === "string") {
          const url = formatUrlServer(item);
          return url ? { url, title: `${brandName} #${idx + 1}` } : null;
        }
        if (item && typeof item === "object" && item.url) {
          const url = formatUrlServer(item.url);
          return url
            ? { url, title: item.title || `${brandName} #${idx + 1}` }
            : null;
        }
        return null;
      })
      .filter((item): item is { url: string; title: string } => item !== null);
  }, [rawGallery, brandName]);

  const carouselImages = galleryImages.slice(0, 10);

  useEffect(() => {
    if (!carouselApi) return;
    const onSelect = () => {
      setActiveSlide(carouselApi.selectedScrollSnap());
    };
    onSelect();
    carouselApi.on("select", onSelect);
    return () => {
      carouselApi.off("select", onSelect);
    };
  }, [carouselApi]);

  useEffect(() => {
    if (!carouselApi || carouselImages.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      carouselApi.scrollNext();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [carouselApi, carouselImages.length, isPaused]);

  if (galleryImages.length === 0) {
    return (
      <div className="p-8 text-center rounded-2xl bg-white border border-dashed border-[#E7ECF0] space-y-2">
        <Images className="w-10 h-10 text-[#2878A5]/50 mx-auto" />
        <h3 className="text-sm font-bold text-[#172B3A]">
          Belum ada galeri foto
        </h3>
        <p className="text-xs text-[#7B8794]">
          Mitra travel ini belum mengunggah dokumentasi perjalanan.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 100% Width Autoplay Carousel (Max 10 images, 5s interval) */}
      <div
        className="relative w-full rounded-2xl overflow-hidden border border-[#E7ECF0] bg-[#123B5D] shadow-xs"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        <Carousel
          setApi={setCarouselApi}
          opts={{ loop: carouselImages.length > 1 }}
          className="w-full"
        >
          <CarouselContent className="-ml-0">
            {carouselImages.map((img, idx) => (
              <CarouselItem key={`${img.url}-${idx}`} className="pl-0">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="relative w-full h-56 block overflow-hidden focus:outline-none"
                >
                  <img
                    src={img.url}
                    alt={img.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>

        <div className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-md text-white text-[10px] font-bold border border-white/15 pointer-events-none">
          {activeSlide + 1} / {carouselImages.length}
        </div>

        {carouselImages.length > 1 && (
          <div className="absolute bottom-2.5 left-0 right-0 flex items-center justify-center gap-1.5 pointer-events-none">
            {carouselImages.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeSlide
                    ? "w-5 bg-[#F4A340]"
                    : "w-1.5 bg-white/50"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Fixed 2-Column Mobile Masonry Grid (No Horizontal Scroll) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-[#123B5D] uppercase tracking-wider">
            Dokumentasi Mitra ({galleryImages.length})
          </h3>
          <span className="text-[10px] text-[#7B8794]">
            Ketuk foto untuk perbesar
          </span>
        </div>

        <div className="columns-2 gap-2.5 space-y-2.5">
          {galleryImages.map((img, idx) => (
            <button
              key={`masonry-${img.url}-${idx}`}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative block w-full break-inside-avoid rounded-xl overflow-hidden border border-[#E7ECF0] bg-white shadow-xs focus:outline-none"
            >
              <img
                src={img.url}
                alt={img.title}
                loading="lazy"
                decoding="async"
                className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </button>
          ))}
        </div>
      </div>

      <MediaLightbox
        images={galleryImages}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
        fallbackTitle={brandName}
      />
    </div>
  );
}

interface TravelAgentDetailViewProps {
  providerId: string;
  searchParams: TravelAgentDetailSearchParams;
  onUpdateSearch: (next: TravelAgentDetailSearchParams) => void;
}

export function TravelAgentDetailView({
  providerId,
  searchParams,
  onUpdateSearch,
}: TravelAgentDetailViewProps) {
  const activeTab: TravelAgentDetailTab = searchParams.tab ?? "events";
  const [eventSearchInput, setEventSearchInput] = useState(
    searchParams.q ?? "",
  );

  useEffect(() => {
    setEventSearchInput(searchParams.q ?? "");
  }, [searchParams.q]);

  const {
    data: providerRes,
    isLoading: isProviderLoading,
    isError: isProviderError,
    refetch: refetchProvider,
  } = useProviderDetail(providerId);
  const provider = providerRes?.data;

  const eventQueryParams = useMemo(
    () => ({
      limit: 10,
      providerId,
      search: searchParams.q,
      searchTarget: "name",
      tripType: searchParams.tripType,
      destination: searchParams.destination,
      eventType: searchParams.eventType,
      days: searchParams.days,
      minPrice: searchParams.minPrice,
      maxPrice: searchParams.maxPrice,
      dateRangeStart: searchParams.dateRangeStart,
      dateRangeEnd: searchParams.dateRangeEnd,
      sort: "desc" as const,
      sortTarget: "createdAt",
    }),
    [providerId, searchParams],
  );

  const {
    data: eventsInfiniteRes,
    isLoading: isEventsLoading,
    isError: isEventsError,
    hasNextPage: hasNextEventsPage,
    isFetchingNextPage: isFetchingNextEventsPage,
    fetchNextPage: fetchNextEventsPage,
    refetch: refetchEvents,
  } = useInfiniteEventList(eventQueryParams, {
    enabled: Boolean(providerId) && activeTab === "events",
  });

  const eventsList =
    eventsInfiniteRes?.pages.flatMap((page) => page?.data ?? []) ?? [];
  const totalEventsCount =
    eventsInfiniteRes?.pages[0]?.meta?.total ?? eventsList.length;

  const handleUpdateFilterParams = useCallback(
    (nextFilters: DepartureSearchParams) => {
      onUpdateSearch(buildTravelAgentDetailSearchParams(activeTab, nextFilters));
    },
    [activeTab, onUpdateSearch],
  );

  const handleTabChange = (nextTab: string) => {
    onUpdateSearch(
      buildTravelAgentDetailSearchParams(
        nextTab as TravelAgentDetailTab,
        searchParams,
      ),
    );
  };

  const handleEventSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleUpdateFilterParams({
      ...searchParams,
      q: eventSearchInput.trim() || undefined,
    });
  };

  const handleClearEventSearch = () => {
    setEventSearchInput("");
    handleUpdateFilterParams({
      ...searchParams,
      q: undefined,
    });
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: provider?.brandName || `Mitra Travel ${BRAND_NAME}`,
          url: shareUrl,
        });
        return;
      } catch {
        // fallback clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Link profil mitra disalin!");
    } catch {
      toast.info("Salin URL browser untuk membagikan.");
    }
  };

  if (isProviderLoading) {
    return (
      <div className="space-y-4 pb-8">
        <Skeleton className="h-44 w-full bg-[#E7ECF0]" />
        <div className="px-4 space-y-3">
          <Skeleton className="h-10 w-full rounded-xl bg-[#E7ECF0]" />
          <Skeleton className="h-44 w-full rounded-2xl bg-[#E7ECF0]" />
          <Skeleton className="h-44 w-full rounded-2xl bg-[#E7ECF0]" />
        </div>
      </div>
    );
  }

  if (isProviderError || !provider) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm font-bold text-[#D9534F]">
          Profil mitra travel tidak ditemukan atau gagal dimuat.
        </p>
        <div className="flex justify-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => refetchProvider()}
            className="rounded-xl bg-[#123B5D] text-white text-xs"
          >
            Muat Ulang
          </Button>
          <Link to="/travel-agents">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-xl border-[#E7ECF0] text-xs"
            >
              Ke Daftar Mitra
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const logoUrl = formatUrlServer(provider.logoUrl);
  const regencyName = provider.regency?.altName || provider.regency?.name;
  const provinceName = provider.province?.altName || provider.province?.name;
  const regionLabel = [regencyName, provinceName].filter(Boolean).join(", ");
  const socialLinks = extractSocialLinks(provider.socialMedia);

  return (
    <div className="min-h-full bg-[#F7F9FC] pb-8 space-y-4">
      {/* Section Head Profile */}
      <div className="bg-white border-b border-[#E7ECF0]">
        <div className="relative h-24 bg-gradient-to-br from-[#123B5D] via-[#1C547E] to-[#2878A5] px-4 pt-3 flex items-start justify-between">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="h-8 w-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-[#123B5D] shadow-sm"
            aria-label="Kembali"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="h-8 w-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-[#123B5D] shadow-sm"
            aria-label="Bagikan"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 pb-4 -mt-8 space-y-3">
          <div className="flex items-end gap-3">
            <Avatar className="h-16 w-16 rounded-2xl border-4 border-white shadow-md bg-white shrink-0">
              {logoUrl && (
                <AvatarImage
                  src={logoUrl}
                  alt={provider.brandName}
                  className="rounded-xl"
                />
              )}
              <AvatarFallback className="rounded-xl bg-[#EBF3F8] text-[#123B5D] text-base font-extrabold">
                {getInitials(provider.brandName)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1 pb-0.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[#2E9D70] border border-[#2E9D70]/25 text-[10px] font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  Mitra Terverifikasi
                </span>
                <span className="text-[10px] text-[#7B8794]">
                  Sejak {formatShortDate(provider.createdAt)}
                </span>
              </div>
              <h1 className="text-lg font-extrabold text-[#172B3A] leading-tight truncate mt-1">
                {provider.brandName}
              </h1>
              <p className="text-xs text-[#7B8794] truncate">
                {provider.brandLegalName}
              </p>
            </div>
          </div>

          {(regionLabel || provider.officeAddress || provider.officeCoordinates) && (
            <div className="p-3 rounded-xl bg-[#F7F9FC] border border-[#E7ECF0] flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0">
                <MapPin className="w-4 h-4 text-[#F4A340] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  {regionLabel && (
                    <p className="text-xs font-bold text-[#123B5D] truncate">
                      {regionLabel}
                    </p>
                  )}
                  {provider.officeAddress && (
                    <p className="text-[11px] text-[#7B8794] leading-snug">
                      {provider.officeAddress}
                    </p>
                  )}
                </div>
              </div>
              {(provider.officeCoordinates || provider.officeAddress) && (
                <button
                  type="button"
                  onClick={() =>
                    openExternalMaps(
                      provider.officeCoordinates,
                      `${provider.brandName} ${provider.officeAddress || ""}`,
                    )
                  }
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#E7ECF0] text-[10px] font-bold text-[#123B5D]"
                >
                  <ExternalLink className="w-3 h-3 text-[#2878A5]" />
                  Peta
                </button>
              )}
            </div>
          )}

          {socialLinks.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {socialLinks.map((soc, idx) => (
                <a
                  key={`${soc.platformKey}-${idx}`}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F7F9FC] border border-[#E7ECF0] hover:border-[#2878A5]/40 text-[11px] font-semibold text-[#172B3A]"
                >
                  {renderSocialIcon(soc.platformKey)}
                  <span className="truncate max-w-[140px]">{soc.label}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 3 URL-Persisted Tabs */}
      <div className="px-4">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="w-full grid grid-cols-3 h-10 rounded-xl bg-white border border-[#E7ECF0] p-1">
            <TabsTrigger
              value="events"
              className="rounded-lg text-[11px] font-bold text-[#7B8794] data-[state=active]:bg-[#123B5D] data-[state=active]:text-white"
            >
              <Compass className="w-3.5 h-3.5 mr-1" />
              Paket Event
            </TabsTrigger>
            <TabsTrigger
              value="departures"
              className="rounded-lg text-[11px] font-bold text-[#7B8794] data-[state=active]:bg-[#123B5D] data-[state=active]:text-white"
            >
              <CalendarDays className="w-3.5 h-3.5 mr-1" />
              Jadwal
            </TabsTrigger>
            <TabsTrigger
              value="gallery"
              className="rounded-lg text-[11px] font-bold text-[#7B8794] data-[state=active]:bg-[#123B5D] data-[state=active]:text-white"
            >
              <Images className="w-3.5 h-3.5 mr-1" />
              Galeri
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Paket Event (/event) */}
          <TabsContent value="events" className="mt-3 space-y-3">
            <form
              onSubmit={handleEventSearchSubmit}
              className="flex items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#7B8794] absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={eventSearchInput}
                  onChange={(e) => setEventSearchInput(e.target.value)}
                  placeholder="Cari paket trip mitra ini..."
                  className="pl-9 pr-8 h-10 rounded-xl bg-white border-[#E7ECF0] text-xs"
                />
                {eventSearchInput && (
                  <button
                    type="button"
                    onClick={handleClearEventSearch}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7B8794]"
                    aria-label="Hapus pencarian"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <Button
                type="submit"
                size="sm"
                className="h-10 px-3.5 rounded-xl bg-[#123B5D] hover:bg-[#0e2f4a] text-white text-xs font-bold shrink-0"
              >
                Cari
              </Button>
              <DepartureFilterSheet
                values={searchParams}
                onApply={handleUpdateFilterParams}
              />
            </form>

            <DepartureActiveFilterChips
              values={searchParams}
              onUpdate={handleUpdateFilterParams}
            />

            <div className="flex items-center justify-between text-[11px] text-[#7B8794]">
              <span>Menampilkan paket event resmi</span>
              <span className="font-bold text-[#123B5D]">
                {isEventsLoading ? "..." : `${totalEventsCount} Paket`}
              </span>
            </div>

            {isEventsError ? (
              <div className="p-6 text-center rounded-2xl bg-white border border-[#E7ECF0] space-y-3">
                <p className="text-xs font-semibold text-[#D9534F]">
                  Gagal memuat paket event mitra.
                </p>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => refetchEvents()}
                  className="rounded-xl bg-[#123B5D] text-white text-xs"
                >
                  Coba Lagi
                </Button>
              </div>
            ) : isEventsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <EventDetailCardSkeleton key={idx} />
                ))}
              </div>
            ) : eventsList.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-white border border-dashed border-[#E7ECF0] space-y-2">
                <Compass className="w-10 h-10 text-[#2878A5]/50 mx-auto" />
                <h3 className="text-sm font-bold text-[#172B3A]">
                  Belum ada paket event
                </h3>
                <p className="text-xs text-[#7B8794]">
                  Tidak ada paket trip yang cocok dengan filter saat ini.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {eventsList.map((ev) => (
                    <EventDetailCard key={ev.id} item={ev} />
                  ))}
                </div>

                <InfiniteScrollTrigger
                  hasNextPage={Boolean(hasNextEventsPage)}
                  isFetchingNextPage={isFetchingNextEventsPage}
                  onLoadMore={() => fetchNextEventsPage()}
                  totalLoaded={eventsList.length}
                  endLabel="Semua paket event telah ditampilkan"
                />
              </>
            )}
          </TabsContent>

          {/* Tab 2: Jadwal Keberangkatan (/event/departure/all/) */}
          <TabsContent value="departures" className="mt-3">
            <DepartureCatalogView
              embedded
              providerId={providerId}
              cardVariant="compact"
              searchParams={searchParams}
              onUpdateSearch={handleUpdateFilterParams}
            />
          </TabsContent>

          {/* Tab 3: Galeri Mitra (Autoplay Carousel max 10 + 2-col Masonry) */}
          <TabsContent value="gallery" className="mt-3">
            <ProviderGalleryTab
              brandName={provider.brandName}
              rawGallery={provider.gallery}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
