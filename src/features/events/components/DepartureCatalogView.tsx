import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Compass, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InfiniteScrollTrigger } from "@/components/shared";
import { useInfiniteDepartureList } from "@/features/events/hooks/event.hook";
import {
  DepartureCard,
  DepartureCardSkeleton,
} from "@/features/events/components/DepartureCard";
import {
  buildDepartureSearchParams,
  DEPARTURE_PRESETS,
  type DepartureSearchParams,
} from "@/features/events/components/EventFilterControls";
import {
  DepartureActiveFilterChips,
  DepartureFilterSheet,
} from "@/features/events/components/DepartureFilterSheet";
import type { DeparturePreset } from "@/features/events/interface/event.type";

interface DepartureCatalogViewProps {
  searchParams: DepartureSearchParams;
  onUpdateSearch: (next: DepartureSearchParams) => void;
  providerId?: string;
  embedded?: boolean;
  cardVariant?: "default" | "compact";
  title?: string;
  hideDestinationFilter?: boolean;
}

export function DepartureCatalogView({
  searchParams,
  onUpdateSearch,
  providerId,
  embedded = false,
  cardVariant = "default",
  title = "Jelajah Jadwal Trip",
  hideDestinationFilter = false,
}: DepartureCatalogViewProps) {
  const [searchInput, setSearchInput] = useState(searchParams.q ?? "");

  useEffect(() => {
    setSearchInput(searchParams.q ?? "");
  }, [searchParams.q]);

  const activePreset: DeparturePreset = searchParams.preset ?? "newest";

  const queryParams = useMemo(
    () => ({
      limit: 10,
      onlyPublic: true,
      providerId,
      preset: activePreset,
      search: searchParams.q,
      searchTarget: "event.name",
      tripType: searchParams.tripType,
      destination: searchParams.destination,
      eventType: searchParams.eventType,
      days: searchParams.days,
      minPrice: searchParams.minPrice,
      maxPrice: searchParams.maxPrice,
      dateRangeStart: searchParams.dateRangeStart,
      dateRangeEnd: searchParams.dateRangeEnd,
    }),
    [providerId, activePreset, searchParams],
  );

  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteDepartureList(queryParams);

  const departures = data?.pages.flatMap((page) => page?.data ?? []) ?? [];
  const totalCount = data?.pages[0]?.meta?.total ?? departures.length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSearch(
      buildDepartureSearchParams({
        ...searchParams,
        q: searchInput.trim() || undefined,
      }),
    );
  };

  const handleClearSearch = () => {
    setSearchInput("");
    onUpdateSearch(
      buildDepartureSearchParams({
        ...searchParams,
        q: undefined,
      }),
    );
  };

  const handleSelectPreset = (preset: DeparturePreset) => {
    onUpdateSearch(
      buildDepartureSearchParams({
        ...searchParams,
        preset,
      }),
    );
  };

  return (
    <div className={embedded ? "space-y-3" : "min-h-full bg-[#F7F9FC] pb-6"}>
      {/* Sticky Header & Controls */}
      <div
        className={
          embedded
            ? "bg-[#F7F9FC] space-y-2.5"
            : "sticky top-[61px] z-20 bg-white/95 backdrop-blur-md border-b border-[#E7ECF0] px-4 py-3 space-y-2.5"
        }
      >
        {!embedded && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="h-8 w-8 rounded-xl border border-[#E7ECF0] bg-[#F7F9FC] flex items-center justify-center text-[#123B5D] shrink-0"
              aria-label="Kembali"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold text-[#123B5D] truncate">
                {title}
              </h1>
              <p className="text-[11px] text-[#7B8794] truncate">
                {isLoading
                  ? "Mencari jadwal keberangkatan..."
                  : `${totalCount} jadwal trip tersedia`}
              </p>
            </div>
          </div>
        )}

        {/* Submit-based Search + Filter Sheet Trigger */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#7B8794] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari nama trip..."
              className="pl-9 pr-8 h-10 rounded-xl bg-white border-[#E7ECF0] text-xs"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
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
            onApply={onUpdateSearch}
            hideDestinationFilter={hideDestinationFilter}
          />
        </form>

        {/* Presets Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {DEPARTURE_PRESETS.map((preset) => {
            const active = activePreset === preset.value;
            return (
              <button
                key={preset.value}
                type="button"
                onClick={() => handleSelectPreset(preset.value)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap border transition-all ${
                  active
                    ? "bg-[#123B5D] text-white border-[#123B5D] shadow-xs"
                    : "bg-white text-[#7B8794] border-[#E7ECF0] hover:text-[#172B3A]"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <DepartureActiveFilterChips
          values={searchParams}
          onUpdate={onUpdateSearch}
          hideDestinationFilter={hideDestinationFilter}
        />
      </div>

      {/* Results List */}
      <div className={embedded ? "space-y-3" : "px-4 pt-4 space-y-3"}>
        {isError ? (
          <div className="p-6 text-center rounded-2xl bg-white border border-[#E7ECF0] space-y-3">
            <p className="text-xs font-semibold text-[#D9534F]">
              Gagal memuat jadwal keberangkatan.
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() => refetch()}
              className="rounded-xl bg-[#123B5D] text-white text-xs"
            >
              Coba Lagi
            </Button>
          </div>
        ) : isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <DepartureCardSkeleton key={idx} variant={cardVariant} />
            ))}
          </div>
        ) : departures.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-white border border-dashed border-[#E7ECF0] space-y-2">
            <Compass className="w-10 h-10 text-[#2878A5]/50 mx-auto" />
            <h2 className="text-sm font-bold text-[#172B3A]">
              Jadwal tidak ditemukan
            </h2>
            <p className="text-xs text-[#7B8794]">
              Coba ubah filter atau kata kunci pencarian.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onUpdateSearch({})}
              className="mt-2 rounded-xl text-xs border-[#E7ECF0]"
            >
              Reset Semua Filter
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {departures.map((item) => (
                <DepartureCard
                  key={item.id}
                  item={item}
                  variant={cardVariant}
                />
              ))}
            </div>

            <InfiniteScrollTrigger
              hasNextPage={Boolean(hasNextPage)}
              isFetchingNextPage={isFetchingNextPage}
              onLoadMore={() => fetchNextPage()}
              totalLoaded={departures.length}
              endLabel="Semua jadwal keberangkatan telah ditampilkan"
            />
          </>
        )}
      </div>
    </div>
  );
}
