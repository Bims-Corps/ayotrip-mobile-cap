import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  MapPin,
  Navigation,
  Radio,
  RefreshCw,
  Sliders,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCompassHeading, useUnwrappedAngle } from "@/hooks/useCompassHeading";
import { useUserLocation } from "@/hooks/useUserLocation";
import { BRAND_NAME } from "@/utils/config";
import {
  calculateDistanceKm,
  calculateQiblaDirection,
  KABAH_COORDINATES,
  qiblaService,
} from "@/services/qiblaService";

export const Route = createFileRoute("/compass")({
  component: CompassPage,
});

const CARDINAL_DIRECTIONS = ["U", "TL", "T", "TG", "S", "BD", "B", "BL"] as const;

function getCardinalDirection(deg: number): string {
  const idx = Math.round(deg / 45) % 8;
  return CARDINAL_DIRECTIONS[idx];
}

function CompassPage() {
  const { userLocation, locationName, isLocating, requestCurrentLocation } =
    useUserLocation();

  const { heading: deviceHeading, hasSensor } = useCompassHeading();
  const [hasGyroSensor, setHasGyroSensor] = useState<boolean>(false);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simulatedHeading, setSimulatedHeading] = useState<number>(0);

  const { data: qiblaData, isLoading: isLoadingQibla } = useQuery({
    queryKey: ["qibla-direction", userLocation.lat, userLocation.lng],
    queryFn: () =>
      qiblaService.getQiblaDirection(userLocation.lat, userLocation.lng),
    staleTime: 1000 * 60 * 10,
  });

  const qiblaDirection =
    qiblaData?.direction ??
    calculateQiblaDirection(userLocation.lat, userLocation.lng);

  const currentHeading = isSimulating ? simulatedHeading % 360 : deviceHeading;
  const dialRotation = useUnwrappedAngle(currentHeading);

  const headingDiff = useMemo(() => {
    let diff = (currentHeading - qiblaDirection) % 360;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    return diff;
  }, [currentHeading, qiblaDirection]);

  const isAlignedWithQibla = Math.abs(headingDiff) <= 4;

  const distanceToKabah = useMemo(
    () =>
      calculateDistanceKm(
        userLocation.lat,
        userLocation.lng,
        KABAH_COORDINATES.latitude,
        KABAH_COORDINATES.longitude,
      ),
    [userLocation.lat, userLocation.lng],
  );

  useEffect(() => {
    if (isAlignedWithQibla && navigator.vibrate) {
      try {
        navigator.vibrate(30);
      } catch {
        // Ignore vibration errors if disabled
      }
    }
  }, [isAlignedWithQibla]);

  const requestGyroPermission = async () => {
    const orientationEvent = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied">;
    };
    if (typeof orientationEvent.requestPermission === "function") {
      try {
        const state = await orientationEvent.requestPermission();
        if (state === "granted") {
          toast.success("Sensor gyroscope diaktifkan!");
          setHasGyroSensor(true);
        } else {
          toast.error("Izin sensor gerak tidak diberikan.");
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        toast.error(`Gagal meminta izin sensor gerak: ${msg}`);
      }
    } else {
      toast.info("Sensor gerak aktif secara otomatis pada perangkat ini.");
    }
  };

  return (
    <div className="p-4 space-y-4 bg-[#F7F9FC] min-h-full pb-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#2E9D70] animate-pulse" />
            <span className="text-[10px] font-bold text-[#2878A5] uppercase tracking-wider">
              {BRAND_NAME} Ibadah &amp; Navigasi
            </span>
          </div>
          <h1 className="text-lg font-black text-[#172B3A] flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#123B5D]" />
            Kompas Kiblat
          </h1>
        </div>

        <Link
          to="/near-mosque"
          className="text-xs font-bold text-[#123B5D] bg-white border border-[#E7ECF0] px-3 py-1.5 rounded-full shadow-xs hover:bg-[#F7F9FC] inline-flex items-center gap-1"
        >
          <MapPin className="w-3.5 h-3.5 text-[#2E9D70]" />
          Masjid
        </Link>
      </div>

      {/* Location Banner Card */}
      <Card className="border-[#E7ECF0] bg-white rounded-2xl shadow-xs overflow-hidden">
        <CardContent className="p-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#EBF3F8] text-[#123B5D] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-[#2878A5]" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#172B3A] truncate">
                {locationName}
              </p>
              <p className="text-[10px] text-[#7B8794]">
                Jarak ke Ka&apos;bah:{" "}
                <strong className="text-[#123B5D]">
                  {distanceToKabah.toLocaleString("id-ID")} km
                </strong>
              </p>
            </div>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={requestCurrentLocation}
            disabled={isLocating}
            className="h-8 px-2.5 rounded-xl border-[#E7ECF0] text-xs font-bold text-[#123B5D] shrink-0 gap-1"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isLocating ? "animate-spin" : ""}`}
            />
            <span>GPS</span>
          </Button>
        </CardContent>
      </Card>

      {/* Main Compass Widget */}
      <Card
        className={`border transition-all duration-300 rounded-3xl overflow-hidden shadow-sm ${
          isAlignedWithQibla
            ? "border-[#2E9D70] bg-gradient-to-b from-white to-[#E8F8F1]"
            : "border-[#E7ECF0] bg-white"
        }`}
      >
        <CardContent className="p-5 flex flex-col items-center justify-center space-y-4 relative">
          {isAlignedWithQibla ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2E9D70] text-white text-xs font-bold shadow-sm animate-pulse">
              <CheckCircle2 className="w-4 h-4" />
              <span>TEPAT MENGHADAP KA&apos;BAH!</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF3F8] text-[#123B5D] text-xs font-semibold border border-[#2878A5]/25">
              <Navigation className="w-3.5 h-3.5 text-[#2878A5] transform rotate-45" />
              <span>
                Putar HP {headingDiff > 0 ? "ke kiri" : "ke kanan"}{" "}
                {Math.abs(Math.round(headingDiff))}°
              </span>
            </div>
          )}

          {/* Compass Dial Outer Ring */}
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
            <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
              <div
                className={`w-0 h-0 border-l-[9px] border-l-transparent border-r-[9px] border-r-transparent border-t-[12px] shadow-sm ${
                  isAlignedWithQibla ? "border-t-[#2E9D70]" : "border-t-[#123B5D]"
                }`}
              />
            </div>

            <div
              className="w-full h-full rounded-full border-4 border-[#E7ECF0] shadow-inner bg-gradient-to-br from-[#FAFCFF] to-[#EDF3F8] relative transition-transform duration-200 ease-out flex items-center justify-center"
              style={{
                transform: `rotate(${-dialRotation}deg)`,
              }}
            >
              <span className="absolute top-2 font-black text-xs text-[#D9534F]">
                U (N)
              </span>
              <span className="absolute bottom-2 font-bold text-xs text-[#7B8794]">
                S
              </span>
              <span className="absolute right-2 font-bold text-xs text-[#7B8794]">
                T (E)
              </span>
              <span className="absolute left-2 font-bold text-xs text-[#7B8794]">
                B (W)
              </span>

              <span className="absolute top-9 right-9 text-[9px] font-semibold text-[#7B8794]/70">
                TL
              </span>
              <span className="absolute bottom-9 right-9 text-[9px] font-semibold text-[#7B8794]/70">
                TG
              </span>
              <span className="absolute bottom-9 left-9 text-[9px] font-semibold text-[#7B8794]/70">
                BD
              </span>
              <span className="absolute top-9 left-9 text-[9px] font-semibold text-[#7B8794]/70">
                BL
              </span>

              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="absolute w-full h-full flex justify-center pointer-events-none"
                  style={{ transform: `rotate(${i * 30}deg)` }}
                >
                  <div
                    className={`w-0.5 rounded-full ${
                      i === 0 ? "h-3.5 bg-[#D9534F]" : "h-2 bg-[#7B8794]/40"
                    }`}
                  />
                </div>
              ))}

              {/* Qibla Pointer */}
              <div
                className="absolute w-full h-full flex flex-col items-center pointer-events-none z-10"
                style={{ transform: `rotate(${qiblaDirection}deg)` }}
              >
                <div
                  className={`w-0.5 h-14 ${
                    isAlignedWithQibla ? "bg-[#2E9D70]" : "bg-[#F4A340]"
                  } shadow-xs mt-3`}
                />

                <div
                  className={`w-9 h-9 rounded-2xl flex items-center justify-center shadow-lg border-2 transition-transform ${
                    isAlignedWithQibla
                      ? "bg-[#2E9D70] border-white text-white scale-110 ring-4 ring-[#2E9D70]/30"
                      : "bg-[#123B5D] border-[#F4A340] text-[#F4A340]"
                  }`}
                  style={{
                    transform: `rotate(${-qiblaDirection + dialRotation}deg)`,
                  }}
                  title="Arah Ka'bah / Qibla"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2a1 1 0 0 1 1 1v1.07A7.002 7.002 0 0 1 19 11v1h1a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h1v-1a7.002 7.002 0 0 1 6-6.93V3a1 1 0 0 1 1-1zm0 4a5 5 0 0 0-5 5v1h10v-1a5 5 0 0 0-5-5zm-2 10v4h4v-4a2 2 0 1 0-4 0z" />
                  </svg>
                </div>

                <span
                  className="text-[9px] font-black mt-1 px-1.5 py-0.2 rounded bg-black/70 text-[#F4A340] backdrop-blur-xs"
                  style={{
                    transform: `rotate(${-qiblaDirection + dialRotation}deg)`,
                  }}
                >
                  KIBLAT
                </span>
              </div>

              <div className="w-24 h-24 rounded-full bg-white shadow-md border border-[#E7ECF0] flex flex-col items-center justify-center z-10">
                <span className="text-xl font-black text-[#123B5D] leading-none">
                  {currentHeading}°
                </span>
                <span className="text-[10px] font-bold text-[#7B8794] mt-0.5 uppercase tracking-wide">
                  {getCardinalDirection(currentHeading)}
                </span>
              </div>
            </div>
          </div>

          <div className="w-full grid grid-cols-2 gap-2 pt-2 border-t border-[#E7ECF0] text-center">
            <div className="p-2 rounded-xl bg-[#F7F9FC] border border-[#E7ECF0]">
              <span className="text-[10px] text-[#7B8794] block">
                Derajat Kiblat
              </span>
              {isLoadingQibla ? (
                <Skeleton className="h-4 w-16 mx-auto mt-1" />
              ) : (
                <span className="text-sm font-black text-[#123B5D]">
                  {qiblaDirection.toFixed(1)}°
                </span>
              )}
            </div>

            <div className="p-2 rounded-xl bg-[#F7F9FC] border border-[#E7ECF0]">
              <span className="text-[10px] text-[#7B8794] block">
                Arah Hadap HP
              </span>
              <span className="text-sm font-black text-[#172B3A]">
                {currentHeading}° {getCardinalDirection(currentHeading)}
              </span>
            </div>
          </div>

          <div className="w-full flex items-center justify-between text-xs pt-1">
            <button
              type="button"
              onClick={requestGyroPermission}
              className="text-[11px] font-bold text-[#2878A5] hover:underline flex items-center gap-1"
            >
              <Radio className="w-3.5 h-3.5" />
              {hasSensor || hasGyroSensor
                ? "Sensor Gyro Aktif"
                : "Aktifkan Sensor HP"}
            </button>

            <button
              type="button"
              onClick={() => setIsSimulating(!isSimulating)}
              className="text-[11px] font-bold text-[#7B8794] hover:text-[#172B3A] flex items-center gap-1"
            >
              <Sliders className="w-3 h-3" />
              {isSimulating ? "Gunakan Sensor Asli" : "Simulasi Putar"}
            </button>
          </div>

          {isSimulating && (
            <div className="w-full p-3 rounded-2xl bg-[#EBF3F8] border border-[#2878A5]/20 space-y-1.5 animate-in fade-in">
              <div className="flex justify-between text-[11px] font-bold text-[#123B5D]">
                <span>Uji Simulasi Putaran HP:</span>
                <span>{simulatedHeading}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="360"
                value={simulatedHeading}
                onChange={(e) => setSimulatedHeading(Number(e.target.value))}
                className="w-full accent-[#123B5D] cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-[#7B8794]">
                <button
                  type="button"
                  onClick={() => setSimulatedHeading(0)}
                  className="hover:underline"
                >
                  0° U
                </button>
                <button
                  type="button"
                  onClick={() => setSimulatedHeading(Math.round(qiblaDirection))}
                  className="text-[#2E9D70] font-bold hover:underline"
                >
                  {Math.round(qiblaDirection)}° (Kiblat)
                </button>
                <button
                  type="button"
                  onClick={() => setSimulatedHeading(180)}
                  className="hover:underline"
                >
                  180° S
                </button>
                <button
                  type="button"
                  onClick={() => setSimulatedHeading(360)}
                  className="hover:underline"
                >
                  360°
                </button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Shortcut to Nearby Mosques Page */}
      <Link to="/near-mosque" className="block">
        <div className="p-4 rounded-2xl bg-gradient-to-r from-[#123B5D] via-[#1A4E78] to-[#2878A5] text-white shadow-md flex items-center justify-between gap-3 active:scale-[0.99] transition-transform">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-[#F4A340]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold truncate">
                Masjid &amp; Musholla Terdekat
              </h2>
              <p className="text-[11px] text-white/80 truncate">
                Lihat peta interaktif dan jarak dari lokasimu
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#F4A340] shrink-0" />
        </div>
      </Link>
    </div>
  );
}
