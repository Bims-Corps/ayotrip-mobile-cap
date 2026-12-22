import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Heart,
  Images,
  MapPin,
  Play,
  Radio,
  Search,
  Share2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useEventList,
  useEventTypes,
  useLikedEventIds,
  useToggleEventLike,
} from "@/features/events/hooks/event.hook";
import type {
  EventListResponse,
  TripType,
} from "@/features/events/interface/event.type";
import {
  formatTripTypeLabel,
  getEventCoverImage,
  getPrimaryGalleryItem,
  isVideoGalleryItem,
} from "@/features/events/components/event.utils";
import { BRAND_NAME } from "@/utils/config";
import { stripHtml } from "@/utils/helper";
import { hasValidAuthSession } from "@/utils/token";

type SortOption =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "duration"
  | "popular";

const SORT_MAP: Record<
  SortOption,
  { sort: "asc" | "desc"; sortTarget: string }
> = {
  newest: { sort: "desc", sortTarget: "createdAt" },
  price_asc: { sort: "asc", sortTarget: "startPrice" },
  price_desc: { sort: "desc", sortTarget: "startPrice" },
  duration: { sort: "desc", sortTarget: "dayDuration" },
  popular: { sort: "desc", sortTarget: "liked" },
};

export function EventExploreView() {
  const navigate = useNavigate();
  const isLoggedIn = hasValidAuthSession();

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedTripType, setSelectedTripType] = useState<"ALL" | TripType>(
    "ALL",
  );
  const [selectedTypeId, setSelectedTypeId] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const { data: likedIdsRes } = useLikedEventIds({ enabled: isLoggedIn });
  const toggleLikeMutation = useToggleEventLike();
  const favoriteIds = isLoggedIn ? (likedIdsRes?.data?.eventIds ?? []) : [];

  const sortConfig = SORT_MAP[sortBy];
  const queryParams = useMemo(
    () => ({
      page,
      limit: 10,
      search: debouncedSearch || undefined,
      searchTarget: debouncedSearch ? "name" : undefined,
      tripType: selectedTripType === "ALL" ? undefined : selectedTripType,
      eventType: selectedTypeId === "ALL" ? undefined : [selectedTypeId],
      sort: sortConfig.sort,
      sortTarget: sortConfig.sortTarget,
    }),
    [page, debouncedSearch, selectedTripType, selectedTypeId, sortConfig],
  );

  const {
    data: response,
    isLoading,
    isError,
    error,
    refetch,
  } = useEventList(queryParams);
  const { data: eventTypesRes } = useEventTypes();

  const events = response?.data || [];
  const meta = response?.meta;
  const totalPages = meta?.totalPages || 1;
  const eventTypes = eventTypesRes?.data || [];

  const handleToggleFavorite = (e: React.MouseEvent, eventId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!hasValidAuthSession()) {
      toast.warning("Login Diperlukan", {
        description: "Silakan masuk untuk menyukai event.",
      });
      navigate({ to: "/login", search: { redirect: "/events" } });
      return;
    }
    if (toggleLikeMutation.isPending) return;
    toggleLikeMutation.mutate({ eventId, action: "toggle" });
  };

  const handleShare = (e: React.MouseEvent, item: EventListResponse) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/events/${item.id}`;
    if (navigator.share) {
      navigator
        .share({
          title: item.name,
          text: `Ikuti event ${item.name} bersama ${item.provider.brandName} di ${BRAND_NAME}!`,
          url,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      toast.info("Tautan event disalin ke clipboard!");
    }
  };

  const resetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setSelectedTripType("ALL");
    setSelectedTypeId("ALL");
    setSortBy("newest");
    setPage(1);
  };

  return (
    <div className="p-4 space-y-4 pb-24 bg-[#F7F9FC]">
      {/* Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#123B5D] via-[#1A4E78] to-[#2878A5] p-5 text-white shadow-md space-y-2">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[#F4A340] text-[11px] font-bold">
            <Radio className="w-3.5 h-3.5 animate-pulse text-[#F4A340]" />
            Eksplorasi Wisata Nusantara
          </div>
          <span className="text-[10px] text-white/80 font-semibold">
            {meta?.total ?? events.length} Event
          </span>
        </div>

        <h1 className="text-lg font-black text-white leading-snug">
          Temukan Trip & Petualangan Terbaik
        </h1>
        <p className="text-xs text-white/85 leading-relaxed">
          Pilih open trip atau private trip resmi dari travel organizer
          terverifikasi dan pesan kursi langsung dari aplikasi.
        </p>
      </div>

      {/* Kompas Shortcut */}
      <Link
        to="/compass"
        className="flex items-center justify-between p-3 rounded-2xl bg-white border border-[#E7ECF0] hover:border-[#2878A5]/40 shadow-xs transition-all"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#EBF3F8] flex items-center justify-center text-[#123B5D]">
            <Compass className="w-4 h-4 text-[#F4A340]" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#172B3A] leading-tight">
              Kompas Kiblat & Masjid Terdekat
            </p>
            <p className="text-[10px] text-[#7B8794]">
              Panduan ibadah selama perjalanan wisata Anda
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[11px] font-bold text-[#2878A5]">
          <span>Buka</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </Link>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7B8794]" />
        <Input
          placeholder="Cari nama event atau trip..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="pl-10 pr-9 h-10 bg-white border-[#E7ECF0] rounded-2xl text-xs"
        />
        {searchInput && (
          <button
            type="button"
            onClick={() => setSearchInput("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7B8794]"
            aria-label="Hapus pencarian"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Trip Type & Sort */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(["ALL", "OPEN_TRIP", "PRIVATE_TRIP", "GENERAL"] as const).map(
            (type) => {
              const labels: Record<string, string> = {
                ALL: "Semua",
                OPEN_TRIP: "Open Trip",
                PRIVATE_TRIP: "Private",
                GENERAL: "General",
              };
              const isSelected = selectedTripType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setSelectedTripType(type);
                    setPage(1);
                  }}
                  className={`px-3 py-1 rounded-xl font-bold text-[11px] whitespace-nowrap transition-all ${
                    isSelected
                      ? "bg-[#123B5D] text-white shadow-xs"
                      : "bg-white text-[#7B8794] border border-[#E7ECF0]"
                  }`}
                >
                  {labels[type]}
                </button>
              );
            },
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <ArrowUpDown className="w-3.5 h-3.5 text-[#7B8794]" />
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortOption);
              setPage(1);
            }}
            className="bg-white text-[11px] font-bold text-[#172B3A] border border-[#E7ECF0] rounded-xl px-2 py-1.5 shadow-xs"
          >
            <option value="newest">Terbaru</option>
            <option value="price_asc">Termurah</option>
            <option value="price_desc">Termahal</option>
            <option value="duration">Durasi</option>
            <option value="popular">Populer</option>
          </select>
        </div>
      </div>

      {/* Event Type Category Chips (Live from GET /event/type) */}
      {eventTypes.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          <button
            type="button"
            onClick={() => {
              setSelectedTypeId("ALL");
              setPage(1);
            }}
            className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap ${
              selectedTypeId === "ALL"
                ? "bg-[#EBF3F8] text-[#123B5D] border border-[#2878A5]/35 font-bold"
                : "bg-white text-[#7B8794] border border-[#E7ECF0]"
            }`}
          >
            Semua Kategori
          </button>
          {eventTypes.map((t) => {
            const isSelected = selectedTypeId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedTypeId(t.id);
                  setPage(1);
                }}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                  isSelected
                    ? "bg-[#EBF3F8] text-[#123B5D] border border-[#2878A5]/35 font-bold"
                    : "bg-white text-[#7B8794] border border-[#E7ECF0]"
                }`}
              >
                {t.displayName}
              </button>
            );
          })}
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-center space-y-2">
          <p className="text-xs font-bold text-[#D9534F]">
            Gagal memuat event dari server
          </p>
          <p className="text-[11px] text-[#7B8794]">
            {(error as Error)?.message || "Periksa koneksi internet Anda."}
          </p>
          <Button
            type="button"
            size="sm"
            onClick={() => refetch()}
            className="h-8 px-3 text-xs bg-[#123B5D] text-white font-bold rounded-xl"
          >
            Coba Lagi
          </Button>
        </div>
      )}

      {/* Events List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="p-4 bg-white rounded-2xl space-y-3 border border-[#E7ECF0]"
            >
              <Skeleton className="h-40 w-full rounded-xl bg-[#E7ECF0]" />
              <Skeleton className="h-4 w-3/4 bg-[#E7ECF0]" />
              <Skeleton className="h-3 w-1/2 bg-[#E7ECF0]" />
            </div>
          ))}
        </div>
      ) : events.length > 0 ? (
        <div className="space-y-4">
          {events.map((event) => {
            const formattedPrice = Number(event.startPrice || 0).toLocaleString(
              "id-ID",
            );
            const cover = getEventCoverImage(event);
            const primaryMedia = getPrimaryGalleryItem(event.gallery);
            const isVideoCover = Boolean(
              primaryMedia && isVideoGalleryItem(primaryMedia),
            );
            const galleryCount = Array.isArray(event.gallery)
              ? event.gallery.length
              : 0;
            const isLiked = favoriteIds.includes(event.id);

            return (
              <Link
                key={event.id}
                to="/events/$eventId"
                params={{ eventId: event.id }}
                className="block group"
              >
                <Card className="overflow-hidden border-[#E7ECF0] bg-white hover:border-[#2878A5]/40 transition-all shadow-sm hover:shadow-md rounded-2xl">
                  <div className="relative h-52 w-full overflow-hidden bg-[#F7F9FC]">
                    {isVideoCover && primaryMedia ? (
                      <>
                        <video
                          src={primaryMedia.url}
                          muted
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <span className="h-10 w-10 rounded-full bg-black/55 backdrop-blur-xs text-white flex items-center justify-center border border-white/25">
                            <Play className="w-4 h-4 fill-white ml-0.5" />
                          </span>
                        </span>
                      </>
                    ) : (
                      <img
                        src={cover}
                        alt={event.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
                      {event.isOnAir ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F4A340] text-slate-950 font-black text-[10px] shadow-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-950" />
                          ON AIR
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/90 text-[#123B5D] font-bold text-[10px]">
                          SEGERA HADIR
                        </span>
                      )}

                      <Badge className="bg-[#123B5D]/85 text-white border-none text-[10px] font-bold">
                        {formatTripTypeLabel(event.tripType)}
                      </Badge>
                    </div>

                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => handleToggleFavorite(e, event.id)}
                        className="h-8 w-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center border border-white/60 shadow-xs"
                        aria-label="Simpan favorit"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isLiked
                              ? "fill-[#D9534F] text-[#D9534F]"
                              : "text-[#7B8794]"
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleShare(e, event)}
                        className="h-8 w-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-[#172B3A] border border-white/60 shadow-xs"
                        aria-label="Bagikan event"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-end justify-between text-white">
                      <div className="space-y-0.5 min-w-0 pr-2">
                        <p className="text-[11px] font-bold text-white flex items-center gap-1 truncate">
                          <MapPin className="w-3.5 h-3.5 text-[#F4A340] shrink-0" />
                          <span className="truncate">
                            {event.destination?.displayName || "Destinasi"}
                          </span>
                        </p>
                        <p className="text-[10px] text-white/80 pl-4 font-medium truncate">
                          {event.eventRegency?.name || ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 text-[10px] shrink-0">
                        {galleryCount > 1 && (
                          <span className="bg-black/55 px-2 py-0.5 rounded-md border border-white/20 font-semibold text-white flex items-center gap-1">
                            <Images className="w-3 h-3 text-[#F4A340]" />
                            {galleryCount}
                          </span>
                        )}
                        <span className="bg-black/50 px-2 py-0.5 rounded-md border border-white/20 font-semibold text-white flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#F4A340]" />
                          {event.dayDuration}H
                        </span>
                        <span className="bg-black/50 px-2 py-0.5 rounded-md border border-white/20 font-bold text-white flex items-center gap-1">
                          <Users className="w-3 h-3 text-[#F4A340]" />
                          {event.seatCapacity}
                        </span>
                      </div>
                    </div>
                  </div>

                  <CardContent className="p-3.5 space-y-2.5">
                    {event.provider && (
                      <div className="flex items-center justify-between pb-2 border-b border-[#E7ECF0] text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          {event.provider.logoUrl && (
                            <img
                              src={event.provider.logoUrl}
                              alt={event.provider.brandName}
                              className="w-7 h-7 rounded-lg object-cover border border-[#E7ECF0] shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <span className="font-extrabold text-[#172B3A] text-xs block truncate">
                              {event.provider.brandName}
                            </span>
                            <span className="text-[10px] text-[#7B8794] block truncate">
                              {event.provider.brandLegalName}
                            </span>
                          </div>
                        </div>

                        {event.isAllowAddon && (
                          <Badge className="bg-[#FFF7ED] text-[#D97706] border border-[#F4A340]/30 text-[9px] font-bold shrink-0">
                            + Addon
                          </Badge>
                        )}
                      </div>
                    )}

                    <div className="space-y-1">
                      <h3 className="font-bold text-[#172B3A] text-sm leading-snug line-clamp-1">
                        {event.name}
                      </h3>
                      <p className="text-xs text-[#7B8794] line-clamp-2 leading-relaxed">
                        {event.summary?.trim() || stripHtml(event.description)}
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-between border-t border-[#E7ECF0]">
                      <div>
                        <span className="text-[10px] text-[#7B8794] block uppercase">
                          Mulai dari
                        </span>
                        <span className="text-base font-black text-[#123B5D]">
                          Rp {formattedPrice}
                        </span>
                      </div>

                      <Button
                        size="sm"
                        className="bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-extrabold text-xs h-8 px-3.5 rounded-xl gap-1"
                      >
                        Lihat Detail
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}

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
                Halaman {page} / {totalPages}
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
          <Compass className="w-10 h-10 text-[#7B8794] mx-auto" />
          <h4 className="text-sm font-bold text-[#172B3A]">
            Tidak Ada Event yang Sesuai
          </h4>
          <p className="text-xs text-[#7B8794]">
            Coba ubah kata kunci pencarian atau filter kategori Anda.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={resetFilters}
            className="text-xs border-[#E7ECF0] text-[#123B5D] rounded-xl"
          >
            Reset Filter
          </Button>
        </div>
      )}
    </div>
  );
}
