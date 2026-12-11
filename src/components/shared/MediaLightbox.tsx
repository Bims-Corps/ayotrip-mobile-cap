import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface LightboxImageItem {
  url: string;
  title?: string;
}

interface MediaLightboxProps {
  images: LightboxImageItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
  fallbackTitle?: string;
}

export function MediaLightbox({
  images,
  activeIndex,
  onClose,
  onChangeIndex,
  fallbackTitle = "Galeri Foto",
}: MediaLightboxProps) {
  const isOpen =
    activeIndex !== null &&
    activeIndex >= 0 &&
    activeIndex < images.length &&
    images.length > 0;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && images.length > 1) {
        onChangeIndex((activeIndex - 1 + images.length) % images.length);
      }
      if (e.key === "ArrowRight" && images.length > 1) {
        onChangeIndex((activeIndex + 1) % images.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, activeIndex, images.length, onClose, onChangeIndex]);

  if (!isOpen || activeIndex === null) return null;

  const current = images[activeIndex];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="flex items-center justify-between text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0 pr-3">
          <p className="text-sm font-bold truncate">
            {current.title || fallbackTitle}
          </p>
          <p className="text-[11px] text-white/65">
            Foto {activeIndex + 1} / {images.length}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="h-9 w-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white shrink-0"
          aria-label="Tutup galeri"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div
        className="relative flex-1 flex items-center justify-center my-3 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={current.url}
          alt={current.title || fallbackTitle}
          loading="lazy"
          decoding="async"
          className="max-h-full max-w-full object-contain rounded-xl"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                onChangeIndex((activeIndex - 1 + images.length) % images.length)
              }
              className="absolute left-1 h-10 w-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center"
              aria-label="Foto sebelumnya"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => onChangeIndex((activeIndex + 1) % images.length)}
              className="absolute right-1 h-10 w-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center"
              aria-label="Foto berikutnya"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div
          className="flex items-center justify-center gap-1.5 pb-2 overflow-x-auto no-scrollbar"
          onClick={(e) => e.stopPropagation()}
        >
          {images.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onChangeIndex(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === activeIndex ? "w-6 bg-[#F4A340]" : "w-1.5 bg-white/40"
              }`}
              aria-label={`Pilih foto ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
