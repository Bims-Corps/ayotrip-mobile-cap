export interface RegionProvinceItem {
  id: string;
  name: string;
  altName?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  createdAt?: string;
}

export interface RegionRegencyItem {
  id: string;
  provinceId: string;
  name: string;
  altName?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  createdAt?: string;
}

export interface RegionListQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  provinceId?: string;
  id?: string;
  sort?: "asc" | "desc";
  sortTarget?: string;
}

export interface DestinationCreator {
  id: string;
  profile?: {
    displayName?: string | null;
    avatarUrl?: string | null;
  } | null;
}

export interface DestinationItem {
  id: string;
  slug: string;
  displayName: string;
  content: string;
  status: string;
  addressName: string;
  provinceId: string;
  regencyId: string;
  coordinates: string;
  gallery?: string[] | null;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  province?: RegionProvinceItem | null;
  regency?: RegionRegencyItem | null;
  creator?: DestinationCreator | null;
}

export interface DestinationListQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  searchTarget?: string;
  status?: string;
  province?: string;
  regency?: string;
  sort?: "asc" | "desc";
  sortTarget?: string;
}
