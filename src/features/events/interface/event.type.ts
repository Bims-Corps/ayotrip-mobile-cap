export type TripType = "OPEN_TRIP" | "PRIVATE_TRIP" | "GENERAL";

export const EventAttributeType = ["HIGHLIGHT", "FACILITY", "EXCLUDE"] as const;
export type EventAttributeDataType = (typeof EventAttributeType)[number];

export interface EventAttributeItem {
  id: number;
  name: string;
  type: EventAttributeDataType;
  logoUrl?: string;
  isActive: boolean;
}

export interface EventDestinationSummary {
  id: string;
  coordinates: string;
  displayName: string;
}

export interface EventRegencySummary {
  id: string;
  name: string;
}

export interface EventProviderSummary {
  id: string;
  brandLegalName: string;
  brandName: string;
  logoUrl: string;
}

export interface EventDepartureAddonItem {
  id: number;
  addonId: string;
  providerId: string;
  name: string;
  price: string | number;
  gallery?: string[];
  description?: string;
}

export interface EventGalleryItem {
  url: string;
  title: string;
  filename: string;
}

export interface EventListResponse {
  id: string;
  providerId: string;
  createdBy: string;
  destinationId: string | null;
  slug: string;
  name: string;
  dayDuration: number;
  seatCapacity: number;
  summary?: string | null;
  description: string;
  isOnAir: boolean;
  isAllowAddon: boolean;
  attributesInclude: Array<string | EventAttributeItem>;
  attributesExclude: Array<string | EventAttributeItem>;
  tag: string[];
  gallery?: EventGalleryItem[];
  regencyId: string | null;
  typeId: string;
  startPrice: string;
  tripType: TripType | string;
  createdAt: string;
  updatedAt: string;
  liked: number;
  attended: number;
  destination: EventDestinationSummary | null;
  eventRegency: EventRegencySummary | null;
  provider: EventProviderSummary;
  coverImage?: string;
}

export interface EventDepartureListResponse {
  id: string;
  eventId: string;
  tripType: TripType | string;
  seatAvailable: number;
  startDate: string;
  endDate: string;
  duration: number;
  isActive: boolean;
  isFull: boolean;
  price: string;
  createdAt: string;
  updatedAt: string;
  addons?: Array<EventDepartureAddonItem | number | string>;
}

export interface DetailedDestination {
  id: string;
  slug: string;
  displayName: string;
  content: string;
  status: string;
  addressName: string;
  provinceId: string;
  regencyId: string;
  coordinates: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  regency?: {
    id: string;
    provinceId: string;
    name: string;
    altName?: string;
    latitude?: number | null;
    longitude?: number | null;
    createdAt: string;
  } | null;
  province?: {
    id: string;
    name: string;
    altName?: string;
    latitude?: number | null;
    longitude?: number | null;
    createdAt: string;
  } | null;
  creator?: {
    id: string;
    profile: {
      displayName: string;
      avatarUrl?: string | null;
    };
  } | null;
}

export interface EventDetailResponse {
  id: string;
  providerId: string;
  createdBy: string;
  destinationId: string | null;
  slug: string;
  name: string;
  dayDuration: number;
  seatCapacity: number;
  summary?: string | null;
  description: string;
  isOnAir: boolean;
  isAllowAddon: boolean;
  attributesInclude: Array<string | EventAttributeItem>;
  attributesExclude: Array<string | EventAttributeItem>;
  tag: string[];
  gallery?: EventGalleryItem[];
  regencyId: string | null;
  typeId: string;
  startPrice: string;
  tripType: TripType | string;
  createdAt: string;
  updatedAt: string;
  liked: number;
  attended: number;
  isLiked?: boolean;
  isSaved?: boolean;
  savedCollectionIds?: string[];
  provider: {
    id?: string;
    brandName: string;
    brandLegalName: string;
    logoUrl?: string;
    isActive?: boolean;
    isBanned?: boolean;
  };
  creator?: {
    id: string;
    profile: {
      displayName: string;
      avatarUrl?: string | null;
    };
  };
  destination: DetailedDestination | null;
  eventRegency?: EventRegencySummary | null;
  timeline?: unknown;
  eventDepartures: EventDepartureListResponse[];
  coverImage?: string;
}

export interface EventTypeListResponse {
  id: string;
  slug: string;
  displayName: string;
  shortText: string;
  gallery: string[];
  updatedAt: string;
}

export interface EventListQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  searchTarget?: string;
  sort?: "asc" | "desc";
  sortTarget?: string;
  tripType?: TripType | "ALL";
  eventType?: string[];
  destination?: string;
  region?: string[];
  attributes?: string[];
  days?: number;
  minPrice?: number;
  maxPrice?: number;
  dateRangeStart?: string;
  dateRangeEnd?: string;
  providerId?: string;
}

export type DeparturePreset = "newest" | "soonest" | "popular" | "almost_full";

export interface DeparturePublicListItem {
  id: string;
  eventId: string;
  tripType: TripType | string;
  seatAvailable: number;
  startDate: string;
  endDate: string;
  duration: number;
  isActive: boolean;
  isFull: boolean;
  price: string | number;
  createdAt: string;
  updatedAt: string;
  addons?: Array<EventDepartureAddonItem | number | string>;
  event: {
    id: string;
    name: string;
    slug: string;
    summary?: string | null;
    dayDuration: number;
    seatCapacity: number;
    startPrice: string | number;
    tripType: TripType | string;
    isOnAir: boolean;
    isAllowAddon: boolean;
    gallery?: EventGalleryItem[] | null;
    coverImage?: string | null;
    destination?: EventDestinationSummary | null;
    eventRegency?: EventRegencySummary | null;
    provider?: EventProviderSummary | null;
    type?: {
      id: string;
      displayName: string;
    } | null;
  };
}

export interface EventLikeToggleResponse {
  eventId: string;
  isLiked: boolean;
  liked: number;
}

export interface EngagementEventSummary {
  id: string;
  providerId: string;
  destinationId: string | null;
  slug: string;
  name: string;
  dayDuration: number;
  seatCapacity: number;
  summary?: string | null;
  description: string;
  isOnAir: boolean;
  isAllowAddon: boolean;
  gallery?: EventGalleryItem[];
  regencyId: string | null;
  typeId: string;
  startPrice: string;
  tripType: TripType | string;
  liked: number;
  attended: number;
  createdAt: string;
  updatedAt: string;
  destination?: EventDestinationSummary | null;
  eventRegency?: EventRegencySummary | null;
  provider?: EventProviderSummary | null;
}

export interface LikedEventItem {
  likedAt: string;
  event: EngagementEventSummary;
}

export interface EventCollectionSummary {
  id: string;
  accountId: string;
  title: string;
  description?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  itemCount: number;
  previewImages: string[];
  eventIds: string[];
  containsEvent?: boolean;
}

export interface EventCollectionItemRecord {
  addedAt: string;
  event: EngagementEventSummary;
}

export interface EventCollectionDetailResponse {
  id: string;
  accountId: string;
  title: string;
  description?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  itemCount: number;
  items: EventCollectionItemRecord[];
}

export interface DeparturePublicListQueryParams {
  page?: number;
  limit?: number;
  providerId?: string;
  onlyPublic?: boolean;
  preset?: DeparturePreset;
  search?: string;
  searchTarget?: string;
  tripType?: TripType | "ALL";
  destination?: string;
  eventType?: string[];
  days?: number;
  minPrice?: number;
  maxPrice?: number;
  dateRangeStart?: string;
  dateRangeEnd?: string;
  sort?: "asc" | "desc";
  sortTarget?: string;
}
