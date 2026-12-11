import { api } from "@/lib/axios";
import type {
  SuccessApiResponse,
  SuccessListApiResponse,
} from "@/features/core/interface/core.type";
import type {
  DestinationItem,
  DestinationListQueryParams,
  RegionListQueryParams,
  RegionProvinceItem,
  RegionRegencyItem,
} from "@/features/destinations/interface/destination.type";

export const destinationApi = {
  list: async (params?: DestinationListQueryParams) => {
    const cleanParams: Record<string, unknown> = {};
    if (params) {
      if (params.page) cleanParams.page = params.page;
      if (params.limit) cleanParams.limit = params.limit;
      if (params.search && params.search.trim()) {
        cleanParams.search = params.search.trim();
        cleanParams.searchTarget = params.searchTarget || "displayName";
      }
      if (params.status) cleanParams.status = params.status;
      if (params.province) cleanParams.province = params.province;
      if (params.regency) cleanParams.regency = params.regency;
      if (params.sort) cleanParams.sort = params.sort;
      if (params.sortTarget) cleanParams.sortTarget = params.sortTarget;
    }

    const { data } = await api.get<SuccessListApiResponse<DestinationItem[]>>(
      "/master/destination",
      {
        params: cleanParams,
        paramsSerializer: { indexes: null },
      },
    );
    return data.body;
  },

  detail: async (destinationId: string) => {
    const { data } = await api.get<SuccessApiResponse<DestinationItem>>(
      `/master/destination/${destinationId}`,
    );
    return data.body;
  },
};

export const regionApi = {
  provinces: async (params?: RegionListQueryParams) => {
    const cleanParams: Record<string, unknown> = {
      page: params?.page ?? 1,
      limit: params?.limit ?? 30,
    };
    if (params?.search?.trim()) cleanParams.search = params.search.trim();
    if (params?.id) cleanParams.id = params.id;
    if (params?.sort) cleanParams.sort = params.sort;
    if (params?.sortTarget) cleanParams.sortTarget = params.sortTarget;

    const { data } = await api.get<
      SuccessListApiResponse<RegionProvinceItem[]>
    >("/master/region/province", {
      params: cleanParams,
      paramsSerializer: { indexes: null },
    });
    return data.body;
  },

  regencies: async (params?: RegionListQueryParams) => {
    const cleanParams: Record<string, unknown> = {
      page: params?.page ?? 1,
      limit: params?.limit ?? 30,
    };
    if (params?.search?.trim()) cleanParams.search = params.search.trim();
    if (params?.provinceId) cleanParams.provinceId = params.provinceId;
    if (params?.id) cleanParams.id = params.id;
    if (params?.sort) cleanParams.sort = params.sort;
    if (params?.sortTarget) cleanParams.sortTarget = params.sortTarget;

    const { data } = await api.get<
      SuccessListApiResponse<RegionRegencyItem[]>
    >("/master/region/regency", {
      params: cleanParams,
      paramsSerializer: { indexes: null },
    });
    return data.body;
  },
};
