import { useEffect, useRef, useState } from "react";

type IOSOrientationEvent = DeviceOrientationEvent & {
  webkitCompassHeading?: number | null;
};

type WindowWithLegacyOrientation = Window & {
  orientation?: number;
};

export function shortestAngleDelta(from: number, to: number): number {
  return ((to - from + 540) % 360) - 180;
}

export interface CompassHeadingState {
  heading: number;
  hasSensor: boolean;
  isAbsolute: boolean;
}

export function useCompassHeading(): CompassHeadingState {
  const [heading, setHeading] = useState<number>(0);
  const [hasSensor, setHasSensor] = useState<boolean>(false);
  const [isAbsolute, setIsAbsolute] = useState<boolean>(false);

  const smoothedRef = useRef<number | null>(null);
  const latestRoundedRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const supportsAbsolute = "ondeviceorientationabsolute" in window;
    const eventName = supportsAbsolute
      ? "deviceorientationabsolute"
      : "deviceorientation";

    const handleOrientation = (rawEvent: Event) => {
      const e = rawEvent as IOSOrientationEvent;
      let raw: number | null = null;
      let eventIsAbsolute = false;

      if (
        typeof e.webkitCompassHeading === "number" &&
        Number.isFinite(e.webkitCompassHeading)
      ) {
        raw = e.webkitCompassHeading;
        eventIsAbsolute = true;
      } else if (
        typeof e.alpha === "number" &&
        Number.isFinite(e.alpha) &&
        (supportsAbsolute || e.absolute === true)
      ) {
        raw = (360 - e.alpha) % 360;
        eventIsAbsolute = supportsAbsolute || e.absolute === true;
      }

      if (raw === null) return;

      const screenAngle =
        typeof screen !== "undefined" && screen.orientation?.angle !== undefined
          ? screen.orientation.angle
          : ((window as WindowWithLegacyOrientation).orientation ?? 0);

      const compensated = (raw + screenAngle + 360) % 360;

      if (smoothedRef.current === null) {
        smoothedRef.current = compensated;
      } else {
        const delta = shortestAngleDelta(smoothedRef.current, compensated);
        smoothedRef.current = (smoothedRef.current + delta * 0.25 + 360) % 360;
      }

      latestRoundedRef.current = Math.round(smoothedRef.current) % 360;

      setHasSensor((prev) => (prev ? prev : true));
      setIsAbsolute((prev) => (prev === eventIsAbsolute ? prev : eventIsAbsolute));

      if (rafIdRef.current === null) {
        rafIdRef.current = window.requestAnimationFrame(() => {
          rafIdRef.current = null;
          const next = latestRoundedRef.current;
          setHeading((prev) =>
            Math.abs(shortestAngleDelta(prev, next)) >= 1 ? next : prev,
          );
        });
      }
    };

    window.addEventListener(eventName, handleOrientation, true);

    return () => {
      window.removeEventListener(eventName, handleOrientation, true);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  return { heading, hasSensor, isAbsolute };
}

export function useUnwrappedAngle(angle: number): number {
  const [total, setTotal] = useState<number>(angle);
  const lastRef = useRef<number>(angle);

  useEffect(() => {
    const delta = shortestAngleDelta(lastRef.current, angle);
    lastRef.current = angle;
    if (delta !== 0) {
      setTotal((prev) => prev + delta);
    }
  }, [angle]);

  return total;
}
