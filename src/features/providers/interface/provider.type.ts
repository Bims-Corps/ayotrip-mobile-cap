import type {
  RegionProvinceItem,
  RegionRegencyItem,
} from "@/features/destinations/interface/destination.type";

export interface SocialMediaItem {
  platform?: string;
  type?: string;
  name?: string;
  url?: string;
  username?: string;
  handle?: string;
  value?: string;
}

export interface ProviderGalleryObject {
  url: string;
  title?: string;
}

export interface ProviderListItem {
  id: string;
  brandName: string;
  brandLegalName: string;
  logoUrl?: string | null;
  isActive: boolean;
  isProviderRoot?: boolean;
  isBanned?: boolean;
  officeAddress?: string | null;
  provinceId?: string | null;
  regencyId?: string | null;
  province?: RegionProvinceItem | null;
  regency?: RegionRegencyItem | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProviderPublicDetail extends ProviderListItem {
  socialMedia?:
    | SocialMediaItem[]
    | Record<string, string | null | undefined>
    | null;
  gallery?: Array<string | ProviderGalleryObject> | null;
  officeCoordinates?: string | null;
}

export interface ProviderListQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  searchTarget?: string;
  isActive?: "true" | "false" | boolean;
  province?: string;
  regency?: string;
  sort?: "asc" | "desc";
  sortTarget?: string;
}
