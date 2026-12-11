import { useEffect, useRef, useState } from "react";
import { cn } from "cn";

interface StickyTopBarProps {
  children: React.ReactNode;
  className?: string;
  headerSelector?: string;
  fallbackTop?: number;
}

export function StickyTopBar({
  children,
  className,
  headerSelector = "#app-mobile-header",
  fallbackTop = 61,
}: StickyTopBarProps) {
  const barRef = useRef<HTMLDivElement | null>(null);
  const [barHeight, setBarHeight] = useState(0);
  const [topOffset, setTopOffset] = useState(fallbackTop);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const barEl = barRef.current;
    const headerEl = document.querySelector<HTMLElement>(headerSelector);

    const measure = () => {
      if (barEl) {
        const nextHeight = Math.ceil(barEl.getBoundingClientRect().height);
        setBarHeight((prev) => (prev === nextHeight ? prev : nextHeight));
      }
      if (headerEl) {
        const nextTop = Math.ceil(headerEl.getBoundingClientRect().height);
        setTopOffset((prev) => (prev === nextTop ? prev : nextTop));
      }
    };

    const rafId = window.requestAnimationFrame(measure);
    window.addEventListener("resize", measure);

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measure);
      if (barEl) observer.observe(barEl);
      if (headerEl) observer.observe(headerEl);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", measure);
      observer?.disconnect();
    };
  }, [headerSelector]);

  useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY > 4;
      setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));
    };
    const rafId = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <div
        ref={barRef}
        style={{ top: topOffset }}
        className={cn(
          "fixed left-0 right-0 z-20 max-w-md mx-auto bg-white/95 backdrop-blur-md border-b border-x border-[#E7ECF0] transition-shadow",
          isScrolled && "shadow-[0_4px_14px_rgba(18,59,93,0.08)]",
          className,
        )}
      >
        {children}
      </div>
      <div
        style={{ height: barHeight }}
        aria-hidden="true"
        className="w-full shrink-0"
      />
    </>
  );
}
