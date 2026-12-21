import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  ArrowRight,
  Compass,
  ExternalLink,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserLocation } from "@/hooks/useUserLocation";
import { BRAND_NAME } from "@/utils/config";
import { type MasjidItem, qiblaService } from "@/services/qiblaService";
import { openExternalMaps } from "@/utils/helper";

export const Route = createFileRoute("/near-mosque")({
  component: NearMosquePage,
});

function createMosqueMarkerIcon(isSelected = false) {
  return L.divIcon({
    className: "custom-masjid-marker",
    html: `
      <div style="
        background: ${isSelected ? "#F4A340" : "#123B5D"};
        color: ${isSelected ? "#123B5D" : "#F4A340"};
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 10px rgba(0,0,0,0.3);
        border: 2px solid white;
        cursor: pointer;
      ">
        <svg style="transform: rotate(45deg); width: 17px; height: 17px;" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2a1 1 0 0 1 1 1v1.07A7.002 7.002 0 0 1 19 11v1h1a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h1v-1a7.002 7.002 0 0 1 6-6.93V3a1 1 0 0 1 1-1zm0 4a5 5 0 0 0-5 5v1h10v-1a5 5 0 0 0-5-5zm-2 10v4h4v-4a2 2 0 1 0-4 0z"/>
        </svg>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
}

function createUserMarkerIcon() {
  return L.divIcon({
    className: "custom-user-marker",
    html: `
      <div style="position: relative; width: 26px; height: 26px; display: flex; align-items: center; justify-content: center;">
        <span style="position: absolute; width: 100%; height: 100%; border-radius: 50%; background: #2878A5; opacity: 0.45; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>
        <div style="position: relative; width: 16px; height: 16px; border-radius: 50%; background: #2878A5; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.35);"></div>
      </div>
    `,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -13],
  });
}

function NearMosquePage() {
  const { userLocation, locationName, isLocating, requestCurrentLocation } =
    useUserLocation();

  const [selectedMasjidId, setSelectedMasjidId] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const markersMapRef = useRef<Record<string, L.Marker>>({});

  const {
    data: masjids = [],
    isLoading: isLoadingMasjids,
    isFetching: isFetchingMasjids,
    refetch: refetchMasjids,
  } = useQuery({
    queryKey: ["near-mosque", userLocation.lat, userLocation.lng],
    queryFn: () =>
      qiblaService.getNearbyMasjids(userLocation.lat, userLocation.lng, 5000),
    staleTime: 1000 * 60 * 5,
  });

  const syncAddMarkersToMap = useCallback(
    (
      items: MasjidItem[],
      uLat: number,
      uLng: number,
      selectedId?: string | null,
    ) => {
      if (!mapInstanceRef.current || !markersLayerRef.current) return;

      const layer = markersLayerRef.current;
      layer.clearLayers();
      markersMapRef.current = {};

      const userMarker = L.marker([uLat, uLng], {
        icon: createUserMarkerIcon(),
        zIndexOffset: 1000,
      }).bindPopup(`
        <div style="font-family: inherit; font-size: 12px; color: #172B3A; padding: 2px;">
          <b style="color: #123B5D;">Lokasi Anda Saat Ini</b>
          <p style="margin: 2px 0 0; color: #7B8794; font-size: 11px;">Akurasi GPS Aktif</p>
        </div>
      `);
      userMarker.addTo(layer);
      userMarkerRef.current = userMarker;

      const bounds = L.latLngBounds([uLat, uLng], [uLat, uLng]);

      items.forEach((m) => {
        const [mLat, mLng] = m.coordinates;
        bounds.extend([mLat, mLng]);

        const isSel = m.id === selectedId;
        const marker = L.marker([mLat, mLng], {
          icon: createMosqueMarkerIcon(isSel),
        });

        marker.bindPopup(`
          <div style="font-family: inherit; font-size: 12px; color: #172B3A; min-width: 170px;">
            <div style="display: flex; align-items: center; gap: 4px; margin-bottom: 2px;">
              <span style="background: #EBF3F8; color: #123B5D; font-size: 9px; font-weight: bold; padding: 1px 6px; border-radius: 4px;">Masjid</span>
            </div>
            <b style="color: #123B5D; font-size: 13px; line-height: 1.2; display: block;">${m.name}</b>
            <p style="margin: 4px 0 6px; color: #7B8794; font-size: 11px; line-height: 1.3;">${m.address}</p>
            <div style="font-weight: bold; color: #2E9D70; font-size: 11px;">
              📍 ${(m.distanceKm ?? 0).toFixed(2)} km dari Anda
            </div>
          </div>
        `);

        marker.on("click", () => {
          setSelectedMasjidId(m.id);
        });

        marker.addTo(layer);
        markersMapRef.current[m.id] = marker;
      });

      mapInstanceRef.current.fitBounds(bounds, {
        padding: [40, 40],
        maxZoom: 16,
        animate: true,
      });
    },
    [],
  );

  // Initialize Leaflet map once on mount
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    const map = L.map(container, {
      center: [userLocation.lat, userLocation.lng],
      zoom: 14,
      zoomControl: false,
    });

    L.control.zoom({ position: "topright" }).addTo(map);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    markersLayerRef.current = markersLayer;
    mapInstanceRef.current = map;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, [userLocation.lat, userLocation.lng]);

  // Sync markers whenever masjids or userLocation updates
  useEffect(() => {
    syncAddMarkersToMap(
      masjids,
      userLocation.lat,
      userLocation.lng,
      selectedMasjidId,
    );
  }, [masjids, userLocation.lat, userLocation.lng, selectedMasjidId, syncAddMarkersToMap]);

  const handleSelectMasjid = (m: MasjidItem) => {
    setSelectedMasjidId(m.id);
    if (mapInstanceRef.current && markersMapRef.current[m.id]) {
      const marker = markersMapRef.current[m.id];
      mapInstanceRef.current.flyTo(m.coordinates, 16, {
        animate: true,
        duration: 1,
      });
      marker.openPopup();
    }
  };

  return (
    <div className="p-4 space-y-4 bg-[#F7F9FC] min-h-full pb-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#2E9D70] animate-pulse" />
            <span className="text-[10px] font-bold text-[#2878A5] uppercase tracking-wider">
              {BRAND_NAME} Ibadah &amp; Navigasi
            </span>
          </div>
          <h1 className="text-lg font-black text-[#172B3A] flex items-center gap-2 truncate">
            <MapPin className="w-5 h-5 text-[#2E9D70] shrink-0" />
            Masjid Terdekat
          </h1>
        </div>

        <Link
          to="/compass"
          className="text-xs font-bold text-[#123B5D] bg-white border border-[#E7ECF0] px-3 py-1.5 rounded-full shadow-xs hover:bg-[#F7F9FC] inline-flex items-center gap-1 shrink-0"
        >
          <Compass className="w-3.5 h-3.5 text-[#F4A340]" />
          Kompas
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
                Radius pencarian 5 km di sekitar posisimu
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              size="sm"
              variant="outline"
              onClick={requestCurrentLocation}
              disabled={isLocating}
              className="h-8 px-2.5 rounded-xl border-[#E7ECF0] text-xs font-bold text-[#123B5D] gap-1"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLocating ? "animate-spin" : ""}`}
              />
              <span>GPS</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Interactive Leaflet Map */}
      <Card className="border-[#E7ECF0] bg-white rounded-3xl overflow-hidden shadow-sm">
        <div className="p-3.5 bg-white border-b border-[#E7ECF0] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-bold text-sm text-[#172B3A] flex items-center gap-1.5 truncate">
              <MapPin className="w-4 h-4 text-[#2E9D70] shrink-0" />
              Peta Masjid Terdekat
            </h2>
            <p className="text-[11px] text-[#7B8794]">
              {isLoadingMasjids
                ? "Mencari masjid di sekitar Anda..."
                : `Menampilkan ${masjids.length} lokasi masjid`}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Badge className="bg-[#EBF3F8] text-[#123B5D] border border-[#2878A5]/25 text-[10px]">
              OSM + Leaflet
            </Badge>
            <Button
              type="button"
              size="icon-sm"
              variant="outline"
              onClick={() => refetchMasjids()}
              disabled={isFetchingMasjids}
              className="h-7 w-7 rounded-lg border-[#E7ECF0]"
              aria-label="Muat ulang daftar masjid"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#123B5D] ${
                  isFetchingMasjids ? "animate-spin" : ""
                }`}
              />
            </Button>
          </div>
        </div>

        <div
          ref={mapContainerRef}
          className="w-full h-72 sm:h-80 z-0 bg-[#E7ECF0]"
          style={{ minHeight: "280px" }}
        />

        <div className="p-2.5 bg-[#F7F9FC] border-t border-[#E7ECF0] flex items-center justify-between text-[11px] text-[#7B8794]">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#123B5D] border border-white" />
            Pin Masjid
            <span className="w-2.5 h-2.5 rounded-full bg-[#2878A5] border border-white ml-2" />
            Lokasi Anda
          </span>

          <button
            type="button"
            onClick={() => {
              if (mapInstanceRef.current && userMarkerRef.current) {
                mapInstanceRef.current.flyTo(
                  [userLocation.lat, userLocation.lng],
                  15,
                );
                userMarkerRef.current.openPopup();
              }
            }}
            className="font-bold text-[#123B5D] hover:underline"
          >
            Pusatkan ke Saya
          </button>
        </div>
      </Card>

      {/* Nearby Masjids List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-[#172B3A] uppercase tracking-wider">
            Daftar Masjid Terdekat ({masjids.length})
          </h3>
          <span className="text-[10px] text-[#7B8794]">
            Ketuk untuk fokus di peta
          </span>
        </div>

        {isLoadingMasjids ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-2xl bg-white" />
            ))}
          </div>
        ) : masjids.length > 0 ? (
          <div className="space-y-2">
            {masjids.map((m) => {
              const isSelected = m.id === selectedMasjidId;
              return (
                <div
                  key={m.id}
                  onClick={() => handleSelectMasjid(m)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? "bg-[#EBF3F8] border-[#123B5D] shadow-xs"
                      : "bg-white border-[#E7ECF0] hover:border-[#2878A5]/40"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-[#123B5D] text-[#F4A340]"
                          : "bg-[#F7F9FC] text-[#2878A5] border border-[#E7ECF0]"
                      }`}
                    >
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <path d="M12 2a1 1 0 0 1 1 1v1.07A7.002 7.002 0 0 1 19 11v1h1a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h1v-1a7.002 7.002 0 0 1 6-6.93V3a1 1 0 0 1 1-1zm0 4a5 5 0 0 0-5 5v1h10v-1a5 5 0 0 0-5-5zm-2 10v4h4v-4a2 2 0 1 0-4 0z" />
                      </svg>
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-[#172B3A] truncate">
                        {m.name}
                      </h4>
                      <p className="text-[11px] text-[#7B8794] truncate">
                        {m.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <span className="text-xs font-black text-[#2E9D70] block">
                        {(m.distanceKm ?? 0).toFixed(2)} km
                      </span>
                      <span className="text-[10px] text-[#2878A5] font-semibold inline-flex items-center gap-0.5">
                        Peta <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openExternalMaps(
                          `${m.coordinates[0]},${m.coordinates[1]}`,
                          m.name,
                        );
                      }}
                      className="h-8 w-8 rounded-xl border border-[#E7ECF0] bg-[#F7F9FC] flex items-center justify-center text-[#123B5D] hover:bg-[#EBF3F8]"
                      aria-label={`Buka rute Google Maps ke ${m.name}`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-6 text-center bg-white rounded-2xl border border-[#E7ECF0] text-xs text-[#7B8794]">
            Belum ada data masjid di sekitar area ini.
          </div>
        )}
      </div>
    </div>
  );
}
