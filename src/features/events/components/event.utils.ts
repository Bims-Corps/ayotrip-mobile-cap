import type { EventAttributeItem } from "@/features/events/interface/event.type";

export const TRIP_TYPE_LABELS: Record<
  string,
  { label: string; className: string }
> = {
  OPEN_TRIP: {
    label: "Open Trip",
    className: "bg-cyan-500/15 text-cyan-800 border border-cyan-500/25",
  },
  PRIVATE_TRIP: {
    label: "Private Trip",
    className: "bg-purple-500/15 text-purple-800 border border-purple-500/25",
  },
  GENERAL: {
    label: "General Trip",
    className: "bg-emerald-500/15 text-emerald-800 border border-emerald-500/25",
  },
};

export function formatTripTypeLabel(tripType?: string): string {
  if (!tripType) return "Trip";
  return TRIP_TYPE_LABELS[tripType]?.label || tripType.replace(/_/g, " ");
}

export function getAttributeLabel(
  item: string | EventAttributeItem,
  attrLookup?: Map<string, string>,
): string {
  if (typeof item === "object" && item !== null) {
    return item.name || String(item.id);
  }
  const str = String(item);
  return attrLookup?.get(str) || str;
}

export function getEventCoverImage(item: {
  coverImage?: string;
  name?: string;
}): string {
  if (item.coverImage) return item.coverImage;
  const nameLower = (item.name || "").toLowerCase();
  if (nameLower.includes("kawah") || nameLower.includes("putih")) {
    return "https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=800&q=80";
  }
  if (
    nameLower.includes("sepatu") ||
    nameLower.includes("roda") ||
    nameLower.includes("bandung")
  ) {
    return "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80";
  }
  if (nameLower.includes("borobudur") || nameLower.includes("candi")) {
    return "https://images.unsplash.com/photo-1605649487212-47bdab064df8?auto=format&fit=crop&w=800&q=80";
  }
  if (nameLower.includes("bromo")) {
    return "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=800&q=80";
  }
  return "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80";
}

export function formatEventDateRange(
  startDateStr?: string,
  endDateStr?: string,
): string {
  if (!startDateStr) return "-";
  try {
    const s = new Date(startDateStr);
    const startFormatted = s.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    if (!endDateStr) return startFormatted;
    const e = new Date(endDateStr);
    const endFormatted = e.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    return `${startFormatted} - ${endFormatted}`;
  } catch {
    return `${startDateStr}${endDateStr ? ` - ${endDateStr}` : ""}`;
  }
}
