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

export interface EventListResponse {
  id: string;
  providerId: string;
  createdBy: string;
  destinationId: string;
  slug: string;
  name: string;
  dayDuration: number;
  seatCapacity: number;
  summary: string;
  description: string;
  isOnAir: boolean;
  isAllowAddon: boolean;
  attributesInclude: Array<string | EventAttributeItem>;
  attributesExclude: Array<string | EventAttributeItem>;
  tag: string[];
  regencyId: string;
  typeId: string;
  startPrice: string;
  tripType: TripType | string;
  createdAt: string;
  updatedAt: string;
  liked: number;
  attended: number;
  destination: EventDestinationSummary;
  eventRegency: EventRegencySummary;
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
  districtId: string | null;
  villageId: string | null;
  coordinates: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  village?: {
    id: string;
    districtId: string;
    name: string;
    createdAt: string;
  } | null;
  district?: {
    id: string;
    regencyId: string;
    name: string;
    altName?: string;
    createdAt: string;
  } | null;
  regency?: {
    id: string;
    provinceId: string;
    name: string;
    altName?: string;
    createdAt: string;
  } | null;
  province?: {
    id: string;
    name: string;
    altName?: string;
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
  destinationId: string;
  slug: string;
  name: string;
  dayDuration: number;
  seatCapacity: number;
  summary: string;
  description: string;
  isOnAir: boolean;
  isAllowAddon: boolean;
  attributesInclude: Array<string | EventAttributeItem>;
  attributesExclude: Array<string | EventAttributeItem>;
  tag: string[];
  regencyId: string;
  typeId: string;
  startPrice: string;
  tripType: TripType | string;
  createdAt: string;
  updatedAt: string;
  liked: number;
  attended: number;
  provider: {
    id?: string;
    brandName: string;
    brandLegalName: string;
    nibNumber?: string;
    logoUrl?: string;
  };
  creator?: {
    id: string;
    profile: {
      displayName: string;
      avatarUrl?: string | null;
    };
  };
  destination: DetailedDestination;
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
  days?: number;
  minPrice?: number;
  maxPrice?: number;
  providerId?: string;
}
