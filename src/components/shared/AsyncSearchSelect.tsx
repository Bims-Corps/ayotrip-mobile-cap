import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronDown, Loader2, Search, X } from "lucide-react";
import { cn } from "cn";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";

export interface AsyncSelectOption {
  value: string;
  label: string;
  description?: string;
}

interface AsyncSearchSelectProps {
  queryKey: readonly unknown[];
  fetchOptions: (search: string) => Promise<AsyncSelectOption[]>;
  value: string;
  onChange: (value: string, option?: AsyncSelectOption | null) => void;
  placeholder?: string;
  title?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  clearable?: boolean;
  selectedLabel?: string;
  className?: string;
}

export function AsyncSearchSelect({
  queryKey,
  fetchOptions,
  value,
  onChange,
  placeholder = "Pilih opsi...",
  title = "Pilih Opsi",
  searchPlaceholder = "Cari...",
  emptyText = "Tidak ada data ditemukan",
  disabled = false,
  clearable = true,
  selectedLabel,
  className,
}: AsyncSearchSelectProps) {
  const [open, setOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [cachedLabel, setCachedLabel] = useState<string>("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!value) {
      setCachedLabel("");
    }
  }, [value]);

  const { data: options = [], isLoading, isFetching } = useQuery({
    queryKey: [...queryKey, debouncedSearch],
    queryFn: () => fetchOptions(debouncedSearch),
    enabled: open,
    staleTime: 1000 * 60,
  });

  const matchedOption = options.find((opt) => opt.value === value);
  const displayLabel =
    matchedOption?.label || selectedLabel || (value ? cachedLabel : "") || "";

  const handleSelect = (option: AsyncSelectOption) => {
    setCachedLabel(option.label);
    onChange(option.value, option);
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCachedLabel("");
    onChange("", null);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <div className={cn("relative w-full", className)}>
        <SheetTrigger asChild disabled={disabled}>
          <button
            type="button"
            disabled={disabled}
            className={cn(
              "w-full h-10 px-3 rounded-xl border border-[#E7ECF0] bg-white text-left text-xs flex items-center justify-between gap-2 transition-colors hover:border-[#2878A5]/50 disabled:opacity-50 disabled:cursor-not-allowed",
              value ? "text-[#172B3A] font-semibold" : "text-[#7B8794]",
            )}
          >
            <span className="truncate">{displayLabel || placeholder}</span>
            <span className="flex items-center gap-1 shrink-0">
              {clearable && value && !disabled && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={handleClear}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setCachedLabel("");
                      onChange("", null);
                    }
                  }}
                  className="p-0.5 rounded-full hover:bg-[#EEF2F6] text-[#7B8794]"
                  aria-label="Hapus pilihan"
                >
                  <X className="w-3.5 h-3.5" />
                </span>
              )}
              <ChevronDown className="w-4 h-4 text-[#7B8794]" />
            </span>
          </button>
        </SheetTrigger>
      </div>

      <SheetContent
        side="bottom"
        className="max-w-md mx-auto rounded-t-3xl p-0 max-h-[80vh] flex flex-col bg-[#F7F9FC]"
      >
        <SheetHeader className="px-4 pt-4 pb-3 border-b border-[#E7ECF0] bg-white rounded-t-3xl">
          <SheetTitle className="text-sm font-extrabold text-[#123B5D]">
            {title}
          </SheetTitle>
          <div className="relative mt-2">
            <Search className="w-4 h-4 text-[#7B8794] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={searchPlaceholder}
              className="pl-9 pr-8 h-9 rounded-xl bg-[#F7F9FC] border-[#E7ECF0] text-xs"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7B8794]"
                aria-label="Bersihkan pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {clearable && value && (
            <button
              type="button"
              onClick={() => {
                setCachedLabel("");
                onChange("", null);
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2.5 rounded-xl bg-white border border-dashed border-[#D9534F]/40 text-xs font-semibold text-[#D9534F] flex items-center justify-between"
            >
              <span>Hapus Pilihan Saat Ini</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {isLoading || isFetching ? (
            <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#7B8794]">
              <Loader2 className="w-4 h-4 animate-spin text-[#2878A5]" />
              <span>Memuat pilihan...</span>
            </div>
          ) : options.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#7B8794]">
              {emptyText}
            </div>
          ) : (
            options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelect(option)}
                  className={cn(
                    "w-full text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-2",
                    isSelected
                      ? "bg-[#EBF3F8] border-[#123B5D] text-[#123B5D]"
                      : "bg-white border-[#E7ECF0] text-[#172B3A] hover:border-[#2878A5]/40",
                  )}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{option.label}</p>
                    {option.description && (
                      <p className="text-[11px] text-[#7B8794] truncate">
                        {option.description}
                      </p>
                    )}
                  </div>
                  {isSelected && (
                    <Check className="w-4 h-4 text-[#123B5D] shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
