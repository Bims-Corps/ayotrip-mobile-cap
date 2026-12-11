import { useCallback, useState } from "react";
import { toast } from "sonner";

export interface UserCoordinates {
  lat: number;
  lng: number;
}

export const DEFAULT_USER_LOCATION: UserCoordinates = {
  lat: -6.2088,
  lng: 106.8456,
};

export function useUserLocation() {
  const [userLocation, setUserLocation] = useState<UserCoordinates>(
    DEFAULT_USER_LOCATION,
  );
  const [locationName, setLocationName] = useState<string>(
    "Jakarta & Sekitarnya (GPS Otomatis)",
  );
  const [isLocating, setIsLocating] = useState<boolean>(false);

  const requestCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      toast.info(
        "Geolocation tidak didukung perangkat ini, menggunakan lokasi default.",
      );
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setUserLocation({ lat, lng });
        setLocationName(`Lat: ${lat}, Lng: ${lng}`);
        setIsLocating(false);
        toast.success("Lokasi GPS berhasil diperbarui!");
      },
      (err) => {
        console.warn("Geolocation error:", err);
        setIsLocating(false);
        toast.info(
          "Izin lokasi ditolak, menggunakan koordinat default (Jakarta).",
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 },
    );
  }, []);

  return {
    userLocation,
    locationName,
    isLocating,
    requestCurrentLocation,
  };
}
