import { CalendarDays, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useEventTypes } from "@/features/events/hooks/event.hook";
import type {
  DeparturePreset,
  TripType,
} from "@/features/events/interface/event.type";
import { formatRupiah } from "@/utils/helper";

export const DEPARTURE_PRESETS: Array<{
  value: DeparturePreset;
  label: string;
}> = [
  { value: "newest", label: "Terbaru" },
  { value: "soonest", label: "Terdekat" },
  { value: "popular", label: "Populer" },
  { value: "almost_full", label: "Hampir Penuh" },
];

export const TRIP_TYPE_OPTIONS: Array<{
  value: TripType | "ALL";
  label: string;
}> = [
  { value: "ALL", label: "Semua" },
  { value: "OPEN_TRIP", label: "Open Trip" },
  { value: "PRIVATE_TRIP", label: "Private Trip" },
  { value: "GENERAL", label: "General" },
];

export const MAX_PRICE_SLIDER = 20_000_000;

export interface DepartureSearchParams {
  q?: string;
  preset?: DeparturePreset;
  tripType?: TripType | "ALL";
  destination?: string;
  eventType?: string[];
  days?: number;
  minPrice?: number;
  maxPrice?: number;
  dateRangeStart?: string;
  dateRangeEnd?: string;
}

export function parseDepartureSearchParams(
  raw: Record<string, unknown>,
): DepartureSearchParams {
  const result: DepartureSearchParams = {};

  if (typeof raw.q === "string" && raw.q.trim()) {
    result.q = raw.q.trim();
  }

  const validPresets: DeparturePreset[] = [
    "newest",
    "soonest",
    "popular",
    "almost_full",
  ];
  if (
    typeof raw.preset === "string" &&
    validPresets.includes(raw.preset as DeparturePreset)
  ) {
    result.preset = raw.preset as DeparturePreset;
  }

  const validTripTypes: Array<TripType | "ALL"> = [
    "ALL",
    "OPEN_TRIP",
    "PRIVATE_TRIP",
    "GENERAL",
  ];
  if (
    typeof raw.tripType === "string" &&
    validTripTypes.includes(raw.tripType as TripType | "ALL") &&
    raw.tripType !== "ALL"
  ) {
    result.tripType = raw.tripType as TripType;
  }

  if (typeof raw.destination === "string" && raw.destination.trim()) {
    result.destination = raw.destination.trim();
  }

  if (Array.isArray(raw.eventType)) {
    const cleaned = raw.eventType
      .map((item) => String(item).trim())
      .filter(Boolean);
    if (cleaned.length > 0) result.eventType = cleaned;
  } else if (typeof raw.eventType === "string" && raw.eventType.trim()) {
    const cleaned = raw.eventType
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (cleaned.length > 0) result.eventType = cleaned;
  }

  const daysNum = Number(raw.days);
  if (Number.isFinite(daysNum) && daysNum > 0) {
    result.days = daysNum;
  }

  const minNum = Number(raw.minPrice);
  if (raw.minPrice !== undefined && raw.minPrice !== "" && Number.isFinite(minNum) && minNum >= 0) {
    result.minPrice = minNum;
  }

  const maxNum = Number(raw.maxPrice);
  if (raw.maxPrice !== undefined && raw.maxPrice !== "" && Number.isFinite(maxNum) && maxNum > 0) {
    result.maxPrice = maxNum;
  }

  if (typeof raw.dateRangeStart === "string" && raw.dateRangeStart.trim()) {
    result.dateRangeStart = raw.dateRangeStart.trim();
  }
  if (typeof raw.dateRangeEnd === "string" && raw.dateRangeEnd.trim()) {
    result.dateRangeEnd = raw.dateRangeEnd.trim();
  }

  return result;
}

export function buildDepartureSearchParams(
  values: DepartureSearchParams,
): DepartureSearchParams {
  const clean: DepartureSearchParams = {};
  if (values.q?.trim()) clean.q = values.q.trim();
  if (values.preset && values.preset !== "newest") clean.preset = values.preset;
  if (values.tripType && values.tripType !== "ALL")
    clean.tripType = values.tripType;
  if (values.destination?.trim()) clean.destination = values.destination.trim();
  if (values.eventType && values.eventType.length > 0)
    clean.eventType = values.eventType;
  if (values.days && values.days > 0) clean.days = values.days;
  if (values.minPrice !== undefined && values.minPrice > 0)
    clean.minPrice = values.minPrice;
  if (values.maxPrice !== undefined && values.maxPrice > 0)
    clean.maxPrice = values.maxPrice;
  if (values.dateRangeStart?.trim())
    clean.dateRangeStart = values.dateRangeStart.trim();
  if (values.dateRangeEnd?.trim())
    clean.dateRangeEnd = values.dateRangeEnd.trim();
  return clean;
}

export function countActiveDepartureFilters(
  values: DepartureSearchParams,
  options?: { ignoreDestination?: boolean },
): number {
  let count = 0;
  if (values.tripType && values.tripType !== "ALL") count++;
  if (!options?.ignoreDestination && values.destination) count++;
  if (values.eventType && values.eventType.length > 0) count++;
  if (values.days && values.days > 0) count++;
  if (values.minPrice !== undefined && values.minPrice > 0) count++;
  if (values.maxPrice !== undefined && values.maxPrice > 0) count++;
  if (values.dateRangeStart || values.dateRangeEnd) count++;
  return count;
}

export function TripTypeFilterSection({
  value,
  onChange,
}: {
  value: TripType | "ALL";
  onChange: (next: TripType | "ALL") => void;
}) {
  return (
    <div className="space-y-2">
      <label className="text-[11px] font-bold text-[#123B5D] uppercase tracking-wider block">
        Tipe Trip
      </label>
      <div className="grid grid-cols-2 gap-2">
        {TRIP_TYPE_OPTIONS.map((opt) => {
          const active = (value || "ALL") === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all text-left flex items-center justify-between ${
                active
                  ? "bg-[#123B5D] text-white border-[#123B5D] shadow-xs"
                  : "bg-white text-[#172B3A] border-[#E7ECF0] hover:border-[#2878A5]/40"
              }`}
            >
              <span>{opt.label}</span>
              {active && <Check className="w-3.5 h-3.5 text-[#F4A340]" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function EventTypeFilterSection({
  selectedIds,
  onChange,
}: {
  selectedIds: string[];
  onChange: (nextIds: string[]) => void;
}) {
  const { data: typesRes, isLoading } = useEventTypes();
  const types = typesRes?.data ?? [];

  const toggleType = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-[11px] font-bold text-[#123B5D] uppercase tracking-wider block">
        Kategori Event
      </label>
      {isLoading ? (
        <p className="text-xs text-[#7B8794]">Memuat kategori...</p>
      ) : types.length === 0 ? (
        <p className="text-xs text-[#7B8794]">Tidak ada kategori tersedia.</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {types.map((t) => {
            const active = selectedIds.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => toggleType(t.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all inline-flex items-center gap-1 ${
                  active
                    ? "bg-[#EBF3F8] text-[#123B5D] border-[#2878A5]"
                    : "bg-white text-[#7B8794] border-[#E7ECF0] hover:text-[#172B3A]"
                }`}
              >
                {active && <Check className="w-3 h-3 text-[#2878A5]" />}
                <span>{t.displayName}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function DaysDurationFilterSection({
  value,
  onChange,
}: {
  value?: number;
  onChange: (next?: number) => void;
}) {
  const quickDays = [1, 2, 3, 5, 7];

  return (
    <div className="space-y-2">
      <label className="text-[11px] font-bold text-[#123B5D] uppercase tracking-wider block">
        Durasi Maksimal (Hari)
      </label>
      <div className="flex flex-wrap gap-1.5">
        {quickDays.map((d) => {
          const active = value === d;
          return (
            <button
              key={d}
              type="button"
              onClick={() => onChange(active ? undefined : d)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                active
                  ? "bg-[#123B5D] text-white border-[#123B5D]"
                  : "bg-white text-[#172B3A] border-[#E7ECF0]"
              }`}
            >
              {d} Hari
            </button>
          );
        })}
      </div>
      <Input
        type="number"
        min={1}
        max={60}
        value={value ?? ""}
        onChange={(e) => {
          const num = Number(e.target.value);
          onChange(
            e.target.value && Number.isFinite(num) && num > 0 ? num : undefined,
          );
        }}
        placeholder="Atau masukkan jumlah hari..."
        className="h-9 rounded-xl bg-white border-[#E7ECF0] text-xs"
      />
    </div>
  );
}

export function PriceRangeFilterSection({
  minPrice,
  maxPrice,
  onChange,
}: {
  minPrice?: number;
  maxPrice?: number;
  onChange: (min?: number, max?: number) => void;
}) {
  const sliderMin = minPrice ?? 0;
  const sliderMax = maxPrice ?? MAX_PRICE_SLIDER;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-bold text-[#123B5D] uppercase tracking-wider">
          Rentang Harga
        </label>
        <span className="text-[11px] font-bold text-[#2878A5]">
          {formatRupiah(sliderMin)} –{" "}
          {sliderMax >= MAX_PRICE_SLIDER
            ? "20 Jt+"
            : formatRupiah(sliderMax)}
        </span>
      </div>

      <Slider
        min={0}
        max={MAX_PRICE_SLIDER}
        step={100_000}
        value={[sliderMin, Math.min(sliderMax, MAX_PRICE_SLIDER)]}
        onValueChange={([nextMin, nextMax]) => {
          onChange(
            nextMin > 0 ? nextMin : undefined,
            nextMax < MAX_PRICE_SLIDER ? nextMax : undefined,
          );
        }}
      />

      <div className="grid grid-cols-2 gap-2">
        <div>
          <span className="text-[10px] text-[#7B8794] block mb-1">
            Harga Min (Rp)
          </span>
          <Input
            type="number"
            min={0}
            step={50000}
            value={minPrice ?? ""}
            onChange={(e) => {
              const num = Number(e.target.value);
              onChange(
                e.target.value !== "" && Number.isFinite(num) && num >= 0
                  ? num
                  : undefined,
                maxPrice,
              );
            }}
            placeholder="0"
            className="h-9 rounded-xl bg-white border-[#E7ECF0] text-xs"
          />
        </div>
        <div>
          <span className="text-[10px] text-[#7B8794] block mb-1">
            Harga Max (Rp)
          </span>
          <Input
            type="number"
            min={0}
            step={50000}
            value={maxPrice ?? ""}
            onChange={(e) => {
              const num = Number(e.target.value);
              onChange(
                minPrice,
                e.target.value !== "" && Number.isFinite(num) && num > 0
                  ? num
                  : undefined,
              );
            }}
            placeholder="Tanpa batas"
            className="h-9 rounded-xl bg-white border-[#E7ECF0] text-xs"
          />
        </div>
      </div>
    </div>
  );
}

export function DateRangeFilterSection({
  dateRangeStart,
  dateRangeEnd,
  onChange,
}: {
  dateRangeStart?: string;
  dateRangeEnd?: string;
  onChange: (start?: string, end?: string) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="text-[11px] font-bold text-[#123B5D] uppercase tracking-wider flex items-center gap-1.5">
        <CalendarDays className="w-3.5 h-3.5 text-[#2878A5]" />
        Tanggal Keberangkatan
      </label>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <span className="text-[10px] text-[#7B8794] block mb-1">
            Dari Tanggal
          </span>
          <Input
            type="date"
            value={dateRangeStart ?? ""}
            onChange={(e) =>
              onChange(e.target.value || undefined, dateRangeEnd)
            }
            className="h-9 rounded-xl bg-white border-[#E7ECF0] text-xs"
          />
        </div>
        <div>
          <span className="text-[10px] text-[#7B8794] block mb-1">
            Sampai Tanggal
          </span>
          <Input
            type="date"
            value={dateRangeEnd ?? ""}
            onChange={(e) =>
              onChange(dateRangeStart, e.target.value || undefined)
            }
            className="h-9 rounded-xl bg-white border-[#E7ECF0] text-xs"
          />
        </div>
      </div>
    </div>
  );
}
