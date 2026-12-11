import { api } from "@/lib/axios";
import type {
  SuccessApiResponse,
  SuccessListApiResponse,
} from "@/features/core/interface/core.type";
import type {
  ProviderListItem,
  ProviderListQueryParams,
  ProviderPublicDetail,
} from "@/features/providers/interface/provider.type";

export const providerApi = {
  list: async (params?: ProviderListQueryParams) => {
    const cleanParams: Record<string, unknown> = {};
    if (params) {
      if (params.page) cleanParams.page = params.page;
      if (params.limit) cleanParams.limit = params.limit;
      if (params.search && params.search.trim()) {
        cleanParams.search = params.search.trim();
        cleanParams.searchTarget = params.searchTarget || "brandName";
      }
      if (params.isActive !== undefined) {
        cleanParams.isActive = String(params.isActive);
      }
      if (params.province) cleanParams.province = params.province;
      if (params.regency) cleanParams.regency = params.regency;
      cleanParams.sort = params.sort || "desc";
      cleanParams.sortTarget = params.sortTarget || "createdAt";
    }

    const { data } = await api.get<SuccessListApiResponse<ProviderListItem[]>>(
      "/provider",
      {
        params: cleanParams,
        paramsSerializer: { indexes: null },
      },
    );
    return data.body;
  },

  detail: async (providerId: string) => {
    const { data } = await api.get<SuccessApiResponse<ProviderPublicDetail>>(
      `/provider/${providerId}`,
    );
    return data.body;
  },
};
