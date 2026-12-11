import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InfiniteScrollTriggerProps {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  totalLoaded?: number;
  endLabel?: string;
}

export function InfiniteScrollTrigger({
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
  totalLoaded = 0,
  endLabel = "Semua data telah ditampilkan",
}: InfiniteScrollTriggerProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage) return;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onLoadMore();
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, onLoadMore]);

  if (!hasNextPage && totalLoaded === 0) return null;

  return (
    <div ref={sentinelRef} className="py-4 flex flex-col items-center gap-2">
      {isFetchingNextPage ? (
        <div className="inline-flex items-center gap-2 text-xs text-[#7B8794] font-medium">
          <Loader2 className="w-4 h-4 animate-spin text-[#2878A5]" />
          <span>Memuat data berikutnya...</span>
        </div>
      ) : hasNextPage ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onLoadMore}
          className="h-8 px-4 rounded-xl border-[#E7ECF0] bg-white text-xs font-bold text-[#123B5D] hover:bg-[#EBF3F8]"
        >
          Muat Lebih Banyak
        </Button>
      ) : (
        <p className="text-[11px] text-[#7B8794] font-medium">{endLabel}</p>
      )}
    </div>
  );
}
