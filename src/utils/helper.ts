import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import { API_ENDPOINT } from "@/utils/config";

const SAFE_EXTERNAL_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);

export function formatUrlServer(path?: string | null): string {
  if (!path) return "";
  const trimmed = path.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  const base = API_ENDPOINT.replace(/\/+$/, "");
  const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${base}${cleanPath}`;
}

export function formatRupiah(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "Rp 0";
  const num = Number(value);
  if (Number.isNaN(num)) return "Rp 0";
  return `Rp ${num.toLocaleString("id-ID")}`;
}

export function parseCoordinate(
  coords?: string | null,
): { lat: number; lng: number } | null {
  if (!coords) return null;
  const parts = coords.split(",").map((s) => Number(s.trim()));
  if (parts.length !== 2) return null;
  const [lat, lng] = parts;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat === 0 && lng === 0) return null;
  return { lat, lng };
}

export function sanitizeExternalUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (!SAFE_EXTERNAL_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function openExternalUrl(rawUrl?: string | null): Promise<void> {
  const safeUrl = sanitizeExternalUrl(rawUrl);
  if (!safeUrl || typeof window === "undefined") return;

  if (safeUrl.startsWith("mailto:") || safeUrl.startsWith("tel:")) {
    window.location.href = safeUrl;
    return;
  }

  if (Capacitor.isNativePlatform()) {
    try {
      await Browser.open({
        url: safeUrl,
        presentationStyle: "popover",
      });
      return;
    } catch {
      // Fallback to browser window
    }
  }

  window.open(safeUrl, "_blank", "noopener,noreferrer");
}

export function openExternalMaps(
  coordinates?: string | null,
  fallbackQuery?: string,
) {
  const parsed = parseCoordinate(coordinates);
  const query = parsed
    ? `${parsed.lat},${parsed.lng}`
    : (fallbackQuery || "").trim();
  if (!query) return;
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  void openExternalUrl(url);
}

export function stripHtml(html?: string | null): string {
  if (!html) return "";
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatShortDate(dateStr?: string | null): string {
  if (!dateStr) return "-";
  try {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function getInitials(name?: string | null): string {
  if (!name) return "AT";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
