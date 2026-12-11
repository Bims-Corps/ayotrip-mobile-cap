import { useState } from "react";
import { ArrowLeft, Compass, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InfiniteScrollTrigger } from "@/components/shared";
import { useInfiniteDestinationList } from "@/features/destinations/hooks/destination.hook";
import {
  DestinationCard,
  DestinationCardSkeleton,
} from "@/features/destinations/components/DestinationCard";

interface DestinationListViewProps {
  searchQuery?: string;
  onUpdateSearch?: (search?: string) => void;
}

export function DestinationListView({
  searchQuery = "",
  onUpdateSearch,
}: DestinationListViewProps) {
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const activeSearch = onUpdateSearch ? searchQuery : localSearch;

  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteDestinationList({
    status: "PUBLISHED",
    limit: 12,
    search: activeSearch || undefined,
    searchTarget: "displayName",
    sort: "desc",
    sortTarget: "createdAt",
  });

  const destinations =
    data?.pages.flatMap((page) => page?.data ?? []) ?? [];
  const totalCount = data?.pages[0]?.meta?.total ?? destinations.length;

  const applySearch = (val: string) => {
    const cleaned = val.trim();
    if (onUpdateSearch) {
      onUpdateSearch(cleaned || undefined);
    } else {
      setLocalSearch(cleaned);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applySearch(searchInput);
  };

  const handleClear = () => {
    setSearchInput("");
    applySearch("");
  };

  return (
    <div className="min-h-full bg-[#F7F9FC] pb-6">
      {/* Sticky Header + Submit-based Search */}
      <div className="sticky top-[61px] z-20 bg-white/95 backdrop-blur-md border-b border-[#E7ECF0] px-4 py-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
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
                Destinasi Nusantara
              </h1>
              <p className="text-[11px] text-[#7B8794] truncate">
                {isLoading
                  ? "Memuat destinasi pilihan..."
                  : `${totalCount} destinasi terkurasi tersedia`}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#7B8794] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari destinasi wisata..."
              className="pl-9 pr-8 h-10 rounded-xl bg-[#F7F9FC] border-[#E7ECF0] text-xs"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClear}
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
            className="h-10 px-4 rounded-xl bg-[#123B5D] hover:bg-[#0e2f4a] text-white text-xs font-bold shrink-0"
          >
            Cari
          </Button>
        </form>
      </div>

      {/* Content */}
      <div className="px-4 pt-4">
        {isError ? (
          <div className="p-6 text-center rounded-2xl bg-white border border-[#E7ECF0] space-y-3">
            <p className="text-xs font-semibold text-[#D9534F]">
              Gagal memuat daftar destinasi.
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
          <div className="grid grid-cols-1 gap-3.5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <DestinationCardSkeleton key={idx} />
            ))}
          </div>
        ) : destinations.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-white border border-dashed border-[#E7ECF0] space-y-2">
            <Compass className="w-10 h-10 text-[#2878A5]/50 mx-auto" />
            <h2 className="text-sm font-bold text-[#172B3A]">
              Destinasi tidak ditemukan
            </h2>
            <p className="text-xs text-[#7B8794]">
              Coba gunakan kata kunci pencarian lain.
            </p>
            {activeSearch && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleClear}
                className="mt-2 rounded-xl text-xs border-[#E7ECF0]"
              >
                Reset Pencarian
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3.5">
              {destinations.map((item) => (
                <DestinationCard key={item.id} item={item} />
              ))}
            </div>

            <InfiniteScrollTrigger
              hasNextPage={Boolean(hasNextPage)}
              isFetchingNextPage={isFetchingNextPage}
              onLoadMore={() => fetchNextPage()}
              totalLoaded={destinations.length}
              endLabel="Semua destinasi telah ditampilkan"
            />
          </>
        )}
      </div>
    </div>
  );
}
