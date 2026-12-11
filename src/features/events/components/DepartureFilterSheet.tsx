import { useEffect, useState } from "react";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { AsyncSearchSelect } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { destinationApi } from "@/features/destinations/apis/destination.api";
import {
  useDestinationDetail,
} from "@/features/destinations/hooks/destination.hook";
import { useEventTypes } from "@/features/events/hooks/event.hook";
import {
  buildDepartureSearchParams,
  countActiveDepartureFilters,
  DateRangeFilterSection,
  DaysDurationFilterSection,
  type DepartureSearchParams,
  EventTypeFilterSection,
  PriceRangeFilterSection,
  TripTypeFilterSection,
} from "@/features/events/components/EventFilterControls";
import { formatTripTypeLabel } from "@/features/events/components/event.utils";
import { formatRupiah } from "@/utils/helper";

interface DepartureFilterSheetProps {
  values: DepartureSearchParams;
  onApply: (next: DepartureSearchParams) => void;
  hideDestinationFilter?: boolean;
}

export function DepartureFilterSheet({
  values,
  onApply,
  hideDestinationFilter = false,
}: DepartureFilterSheetProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DepartureSearchParams>(values);

  useEffect(() => {
    if (open) {
      setDraft(values);
    }
  }, [open, values]);

  const { data: selectedDestRes } = useDestinationDetail(
    draft.destination || "",
    { enabled: Boolean(draft.destination) && !hideDestinationFilter },
  );
  const selectedDestLabel = selectedDestRes?.data?.displayName;

  const activeCount = countActiveDepartureFilters(values, {
    ignoreDestination: hideDestinationFilter,
  });

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    onApply(buildDepartureSearchParams(draft));
    setOpen(false);
  };

  const handleReset = () => {
    const next: DepartureSearchParams = {};
    if (values.preset && values.preset !== "newest") {
      next.preset = values.preset;
    }
    if (hideDestinationFilter && values.destination) {
      next.destination = values.destination;
    }
    setDraft(next);
    onApply(next);
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-10 px-3 rounded-xl border-[#E7ECF0] bg-white text-xs font-bold text-[#123B5D] gap-1.5 shrink-0 relative"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#2878A5]" />
          <span>Filter</span>
          {activeCount > 0 && (
            <span className="h-4 min-w-4 px-1 rounded-full bg-[#F4A340] text-slate-950 text-[10px] font-black inline-flex items-center justify-center">
              {activeCount}
            </span>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent
        side="bottom"
        className="max-w-md mx-auto rounded-t-3xl p-0 max-h-[88vh] flex flex-col bg-[#F7F9FC]"
      >
        <SheetHeader className="px-4 pt-4 pb-3 border-b border-[#E7ECF0] bg-white rounded-t-3xl">
          <SheetTitle className="text-sm font-extrabold text-[#123B5D]">
            Filter Pencarian Trip
          </SheetTitle>
        </SheetHeader>

        <form
          onSubmit={handleApply}
          className="flex-1 flex flex-col min-h-0"
        >
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#123B5D] uppercase tracking-wider block">
                Kata Kunci
              </label>
              <Input
                value={draft.q ?? ""}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, q: e.target.value }))
                }
                placeholder="Nama event atau aktivitas..."
                className="h-10 rounded-xl bg-white border-[#E7ECF0] text-xs"
              />
            </div>

            {!hideDestinationFilter && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[#123B5D] uppercase tracking-wider block">
                  Destinasi Wisata
                </label>
                <AsyncSearchSelect
                  queryKey={["destinations", "select"]}
                  value={draft.destination ?? ""}
                  selectedLabel={selectedDestLabel}
                  placeholder="Semua destinasi"
                  title="Pilih Destinasi"
                  searchPlaceholder="Cari nama destinasi..."
                  fetchOptions={async (search) => {
                    const res = await destinationApi.list({
                      page: 1,
                      limit: 25,
                      status: "PUBLISHED",
                      search: search || undefined,
                    });
                    return (res.data ?? []).map((dest) => ({
                      value: dest.id,
                      label: dest.displayName,
                      description:
                        [
                          dest.regency?.altName || dest.regency?.name,
                          dest.province?.altName || dest.province?.name,
                        ]
                          .filter(Boolean)
                          .join(", ") || undefined,
                    }));
                  }}
                  onChange={(val) =>
                    setDraft((prev) => ({
                      ...prev,
                      destination: val || undefined,
                    }))
                  }
                />
              </div>
            )}

            <DateRangeFilterSection
              dateRangeStart={draft.dateRangeStart}
              dateRangeEnd={draft.dateRangeEnd}
              onChange={(dateRangeStart, dateRangeEnd) =>
                setDraft((prev) => ({ ...prev, dateRangeStart, dateRangeEnd }))
              }
            />

            <TripTypeFilterSection
              value={draft.tripType ?? "ALL"}
              onChange={(tripType) =>
                setDraft((prev) => ({ ...prev, tripType }))
              }
            />

            <EventTypeFilterSection
              selectedIds={draft.eventType ?? []}
              onChange={(eventType) =>
                setDraft((prev) => ({ ...prev, eventType }))
              }
            />

            <DaysDurationFilterSection
              value={draft.days}
              onChange={(days) => setDraft((prev) => ({ ...prev, days }))}
            />

            <PriceRangeFilterSection
              minPrice={draft.minPrice}
              maxPrice={draft.maxPrice}
              onChange={(minPrice, maxPrice) =>
                setDraft((prev) => ({ ...prev, minPrice, maxPrice }))
              }
            />
          </div>

          <SheetFooter className="p-4 border-t border-[#E7ECF0] bg-white flex-row gap-2 safe-area-bottom">
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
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
  );
}

export function DepartureActiveFilterChips({
  values,
  onUpdate,
  hideDestinationFilter = false,
}: {
  values: DepartureSearchParams;
  onUpdate: (next: DepartureSearchParams) => void;
  hideDestinationFilter?: boolean;
}) {
  const { data: destRes } = useDestinationDetail(values.destination || "", {
    enabled: Boolean(values.destination) && !hideDestinationFilter,
  });
  const { data: typesRes } = useEventTypes({
    enabled: Boolean(values.eventType && values.eventType.length > 0),
  });

  const typeMap = new Map(
    (typesRes?.data ?? []).map((t) => [t.id, t.displayName]),
  );

  const chips: Array<{ key: string; label: string; onRemove: () => void }> = [];

  if (values.q) {
    chips.push({
      key: "q",
      label: `Cari: "${values.q}"`,
      onRemove: () => onUpdate(buildDepartureSearchParams({ ...values, q: undefined })),
    });
  }

  if (!hideDestinationFilter && values.destination) {
    chips.push({
      key: "destination",
      label: `Destinasi: ${destRes?.data?.displayName || "Dipilih"}`,
      onRemove: () =>
        onUpdate(buildDepartureSearchParams({ ...values, destination: undefined })),
    });
  }

  if (values.tripType && values.tripType !== "ALL") {
    chips.push({
      key: "tripType",
      label: formatTripTypeLabel(values.tripType),
      onRemove: () =>
        onUpdate(buildDepartureSearchParams({ ...values, tripType: undefined })),
    });
  }

  if (values.eventType && values.eventType.length > 0) {
    values.eventType.forEach((id) => {
      chips.push({
        key: `type-${id}`,
        label: typeMap.get(id) || "Kategori",
        onRemove: () =>
          onUpdate(
            buildDepartureSearchParams({
              ...values,
              eventType: values.eventType?.filter((item) => item !== id),
            }),
          ),
      });
    });
  }

  if (values.days) {
    chips.push({
      key: "days",
      label: `Maks ${values.days} Hari`,
      onRemove: () =>
        onUpdate(buildDepartureSearchParams({ ...values, days: undefined })),
    });
  }

  if (values.minPrice !== undefined || values.maxPrice !== undefined) {
    chips.push({
      key: "price",
      label: `${values.minPrice ? formatRupiah(values.minPrice) : "Rp 0"} – ${
        values.maxPrice ? formatRupiah(values.maxPrice) : "∞"
      }`,
      onRemove: () =>
        onUpdate(
          buildDepartureSearchParams({
            ...values,
            minPrice: undefined,
            maxPrice: undefined,
          }),
        ),
    });
  }

  if (values.dateRangeStart || values.dateRangeEnd) {
    chips.push({
      key: "date",
      label: `${values.dateRangeStart || "..."} s/d ${values.dateRangeEnd || "..."}`,
      onRemove: () =>
        onUpdate(
          buildDepartureSearchParams({
            ...values,
            dateRangeStart: undefined,
            dateRangeEnd: undefined,
          }),
        ),
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onRemove}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EBF3F8] border border-[#2878A5]/25 text-[11px] font-bold text-[#123B5D] shrink-0"
        >
          <span>{chip.label}</span>
          <X className="w-3 h-3 text-[#2878A5]" />
        </button>
      ))}
    </div>
  );
}
