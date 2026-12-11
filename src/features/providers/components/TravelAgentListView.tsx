import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Building2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { AsyncSearchSelect, InfiniteScrollTrigger } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { regionApi } from "@/features/destinations/apis/destination.api";
import {
  useProvinceById,
  useRegencyById,
} from "@/features/destinations/hooks/destination.hook";
import { useInfiniteProviderList } from "@/features/providers/hooks/provider.hook";
import {
  TravelAgentCard,
  TravelAgentCardSkeleton,
} from "@/features/providers/components/TravelAgentCard";

export interface TravelAgentSearchParams {
  search?: string;
  searchTarget?: "brandName" | "brandLegalName";
  province?: string;
  regency?: string;
}

export function parseTravelAgentSearchParams(
  raw: Record<string, unknown>,
): TravelAgentSearchParams {
  const out: TravelAgentSearchParams = {};
  if (typeof raw.search === "string" && raw.search.trim()) {
    out.search = raw.search.trim();
  }
  if (raw.searchTarget === "brandLegalName" || raw.searchTarget === "brandName") {
    if (raw.searchTarget !== "brandName") {
      out.searchTarget = raw.searchTarget;
    }
  }
  if (typeof raw.province === "string" && raw.province.trim()) {
    out.province = raw.province.trim();
  }
  if (typeof raw.regency === "string" && raw.regency.trim()) {
    out.regency = raw.regency.trim();
  }
  return out;
}

function buildTravelAgentSearchParams(
  values: TravelAgentSearchParams,
): TravelAgentSearchParams {
  const out: TravelAgentSearchParams = {};
  if (values.search?.trim()) out.search = values.search.trim();
  if (values.searchTarget && values.searchTarget !== "brandName") {
    out.searchTarget = values.searchTarget;
  }
  if (values.province?.trim()) out.province = values.province.trim();
  if (values.regency?.trim()) out.regency = values.regency.trim();
  return out;
}

interface TravelAgentListViewProps {
  searchParams: TravelAgentSearchParams;
  onUpdateSearch: (next: TravelAgentSearchParams) => void;
}

export function TravelAgentListView({
  searchParams,
  onUpdateSearch,
}: TravelAgentListViewProps) {
  const [searchInput, setSearchInput] = useState(searchParams.search ?? "");
  const [filterOpen, setFilterOpen] = useState(false);
  const [draft, setDraft] = useState<TravelAgentSearchParams>(searchParams);

  useEffect(() => {
    setSearchInput(searchParams.search ?? "");
  }, [searchParams.search]);

  useEffect(() => {
    if (filterOpen) {
      setDraft(searchParams);
    }
  }, [filterOpen, searchParams]);

  const { data: appliedProvince } = useProvinceById(searchParams.province);
  const { data: appliedRegency } = useRegencyById(searchParams.regency);
  const { data: draftProvince } = useProvinceById(draft.province);
  const { data: draftRegency } = useRegencyById(draft.regency);

  const queryParams = useMemo(
    () => ({
      limit: 12,
      isActive: "true" as const,
      search: searchParams.search,
      searchTarget: searchParams.searchTarget || "brandName",
      province: searchParams.province,
      regency: searchParams.regency,
      sort: "desc" as const,
      sortTarget: "createdAt",
    }),
    [searchParams],
  );

  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteProviderList(queryParams);

  const providers = useMemo(() => {
    const all = data?.pages.flatMap((page) => page?.data ?? []) ?? [];
    return all.filter((item) => item.isBanned !== true);
  }, [data]);

  const totalCount = data?.pages[0]?.meta?.total ?? providers.length;

  const activeRegionFilterCount =
    (searchParams.province ? 1 : 0) +
    (searchParams.regency ? 1 : 0) +
    (searchParams.searchTarget === "brandLegalName" ? 1 : 0);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSearch(
      buildTravelAgentSearchParams({
        ...searchParams,
        search: searchInput.trim() || undefined,
      }),
    );
  };

  const handleClearSearch = () => {
    setSearchInput("");
    onUpdateSearch(
      buildTravelAgentSearchParams({
        ...searchParams,
        search: undefined,
      }),
    );
  };

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSearch(
      buildTravelAgentSearchParams({
        ...draft,
        search: searchInput.trim() || draft.search,
      }),
    );
    setFilterOpen(false);
  };

  const handleFilterReset = () => {
    setSearchInput("");
    setDraft({});
    onUpdateSearch({});
    setFilterOpen(false);
  };

  return (
    <div className="min-h-full bg-[#F7F9FC] pb-6 relative">
      {/* Sticky Filter Bar */}
      <div className="sticky top-[61px] z-20 bg-white/95 backdrop-blur-md border-b border-[#E7ECF0] px-4 py-3 space-y-2.5">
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
              Mitra Travel Agent
            </h1>
            <p className="text-[11px] text-[#7B8794] truncate">
              {isLoading
                ? "Memuat daftar mitra terverifikasi..."
                : `${totalCount} mitra travel resmi terverifikasi`}
            </p>
          </div>
        </div>

        {/* Submit-based Search + Region Filter Sheet */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#7B8794] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari nama mitra travel..."
              className="pl-9 pr-8 h-10 rounded-xl bg-[#F7F9FC] border-[#E7ECF0] text-xs"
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

          <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-10 px-3 rounded-xl border-[#E7ECF0] bg-white text-xs font-bold text-[#123B5D] gap-1 shrink-0"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#2878A5]" />
                {activeRegionFilterCount > 0 && (
                  <span className="h-4 min-w-4 px-1 rounded-full bg-[#F4A340] text-slate-950 text-[10px] font-black inline-flex items-center justify-center">
                    {activeRegionFilterCount}
                  </span>
                )}
              </Button>
            </SheetTrigger>

            <SheetContent
              side="bottom"
              className="max-w-md mx-auto rounded-t-3xl p-0 max-h-[85vh] flex flex-col bg-[#F7F9FC]"
            >
              <SheetHeader className="px-4 pt-4 pb-3 border-b border-[#E7ECF0] bg-white rounded-t-3xl">
                <SheetTitle className="text-sm font-extrabold text-[#123B5D]">
                  Filter Mitra Travel Agent
                </SheetTitle>
              </SheetHeader>

              <form
                onSubmit={handleFilterSubmit}
                className="flex-1 flex flex-col min-h-0"
              >
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-[#123B5D] uppercase tracking-wider block">
                      Cari Berdasarkan
                    </label>
                    <Select
                      value={draft.searchTarget || "brandName"}
                      onValueChange={(val) =>
                        setDraft((prev) => ({
                          ...prev,
                          searchTarget: val as "brandName" | "brandLegalName",
                        }))
                      }
                    >
                      <SelectTrigger className="w-full h-10 rounded-xl bg-white border-[#E7ECF0] text-xs font-semibold text-[#172B3A]">
                        <SelectValue placeholder="Pilih target pencarian" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="brandName">Nama Brand</SelectItem>
                        <SelectItem value="brandLegalName">
                          Nama Badan Usaha
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-[#123B5D] uppercase tracking-wider block">
                      Provinsi
                    </label>
                    <AsyncSearchSelect
                      queryKey={["regions", "provinces", "select"]}
                      value={draft.province ?? ""}
                      selectedLabel={
                        draftProvince?.altName || draftProvince?.name
                      }
                      placeholder="Semua provinsi"
                      title="Pilih Provinsi"
                      searchPlaceholder="Cari nama provinsi..."
                      fetchOptions={async (search) => {
                        const res = await regionApi.provinces({
                          page: 1,
                          limit: 30,
                          search: search || undefined,
                        });
                        return (res.data ?? []).map((p) => ({
                          value: p.id,
                          label: p.altName || p.name,
                        }));
                      }}
                      onChange={(val) =>
                        setDraft((prev) => ({
                          ...prev,
                          province: val || undefined,
                          regency: undefined,
                        }))
                      }
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-[#123B5D] uppercase tracking-wider block">
                      Kota / Kabupaten
                    </label>
                    <AsyncSearchSelect
                      queryKey={[
                        "regions",
                        "regencies",
                        "select",
                        draft.province ?? "all",
                      ]}
                      value={draft.regency ?? ""}
                      selectedLabel={
                        draftRegency?.altName || draftRegency?.name
                      }
                      placeholder="Semua kota / kabupaten"
                      title="Pilih Kota / Kabupaten"
                      searchPlaceholder="Cari nama kota atau kabupaten..."
                      fetchOptions={async (search) => {
                        const res = await regionApi.regencies({
                          page: 1,
                          limit: 30,
                          provinceId: draft.province || undefined,
                          search: search || undefined,
                        });
                        return (res.data ?? []).map((r) => ({
                          value: r.id,
                          label: r.altName || r.name,
                        }));
                      }}
                      onChange={(val) =>
                        setDraft((prev) => ({
                          ...prev,
                          regency: val || undefined,
                        }))
                      }
                    />
                  </div>
                </div>

                <SheetFooter className="p-4 border-t border-[#E7ECF0] bg-white flex-row gap-2 safe-area-bottom">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleFilterReset}
                    className="h-10 rounded-xl border-[#E7ECF0] text-xs font-bold text-[#7B8794] gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 h-10 rounded-xl bg-[#123B5D] hover:bg-[#0e2f4a] text-white text-xs font-bold"
                  >
                    Terapkan Filter
                  </Button>
                </SheetFooter>
              </form>
            </SheetContent>
          </Sheet>
        </form>

        {/* Active Chips */}
        {(searchParams.search ||
          searchParams.province ||
          searchParams.regency ||
          searchParams.searchTarget === "brandLegalName") && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {searchParams.search && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EBF3F8] border border-[#2878A5]/25 text-[11px] font-bold text-[#123B5D] shrink-0"
              >
                <span>
                  {searchParams.searchTarget === "brandLegalName"
                    ? "Badan Usaha: "
                    : "Cari: "}
                  "{searchParams.search}"
                </span>
                <X className="w-3 h-3 text-[#2878A5]" />
              </button>
            )}

            {searchParams.province && (
              <button
                type="button"
                onClick={() =>
                  onUpdateSearch(
                    buildTravelAgentSearchParams({
                      ...searchParams,
                      province: undefined,
                      regency: undefined,
                    }),
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EBF3F8] border border-[#2878A5]/25 text-[11px] font-bold text-[#123B5D] shrink-0"
              >
                <span>
                  Provinsi:{" "}
                  {appliedProvince?.altName ||
                    appliedProvince?.name ||
                    "Dipilih"}
                </span>
                <X className="w-3 h-3 text-[#2878A5]" />
              </button>
            )}

            {searchParams.regency && (
              <button
                type="button"
                onClick={() =>
                  onUpdateSearch(
                    buildTravelAgentSearchParams({
                      ...searchParams,
                      regency: undefined,
                    }),
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EBF3F8] border border-[#2878A5]/25 text-[11px] font-bold text-[#123B5D] shrink-0"
              >
                <span>
                  Kota:{" "}
                  {appliedRegency?.altName || appliedRegency?.name || "Dipilih"}
                </span>
                <X className="w-3 h-3 text-[#2878A5]" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Results List */}
      <div className="px-4 pt-4">
        {isError ? (
          <div className="p-6 text-center rounded-2xl bg-white border border-[#E7ECF0] space-y-3">
            <p className="text-xs font-semibold text-[#D9534F]">
              Gagal memuat daftar mitra travel.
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
            {Array.from({ length: 5 }).map((_, idx) => (
              <TravelAgentCardSkeleton key={idx} />
            ))}
          </div>
        ) : providers.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-white border border-dashed border-[#E7ECF0] space-y-2">
            <Building2 className="w-10 h-10 text-[#2878A5]/50 mx-auto" />
            <h2 className="text-sm font-bold text-[#172B3A]">
              Mitra travel tidak ditemukan
            </h2>
            <p className="text-xs text-[#7B8794]">
              Coba ubah wilayah atau kata kunci pencarian.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleFilterReset}
              className="mt-2 rounded-xl text-xs border-[#E7ECF0]"
            >
              Reset Pencarian
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-2.5">
              {providers.map((item) => (
                <TravelAgentCard key={item.id} item={item} />
              ))}
            </div>

            <InfiniteScrollTrigger
              hasNextPage={Boolean(hasNextPage)}
              isFetchingNextPage={isFetchingNextPage}
              onLoadMore={() => fetchNextPage()}
              totalLoaded={providers.length}
              endLabel="Semua mitra travel telah ditampilkan"
            />
          </>
        )}
      </div>
    </div>
  );
}
