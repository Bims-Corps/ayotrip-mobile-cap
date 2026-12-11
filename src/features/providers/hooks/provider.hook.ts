import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import type { QueryConfig } from "@/features/core/interface/core.type";
import { providerApi } from "@/features/providers/apis/provider.api";
import type { ProviderListQueryParams } from "@/features/providers/interface/provider.type";
import { STALE_TIME } from "@/utils/config";

export const providerKeys = {
  all: ["providers"] as const,
  list: (params?: ProviderListQueryParams) =>
    ["providers", "list", params] as const,
  infinite: (params?: Omit<ProviderListQueryParams, "page">) =>
    ["providers", "infinite", params] as const,
  detail: (providerId: string) =>
    ["providers", "detail", providerId] as const,
};

export function useProviderList(
  params?: ProviderListQueryParams,
  config?: QueryConfig,
) {
  return useQuery({
    queryKey: providerKeys.list(params),
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? true,
    placeholderData: keepPreviousData,
    queryFn: () => providerApi.list(params),
  });
}

export function useInfiniteProviderList(
  params?: Omit<ProviderListQueryParams, "page">,
  config?: QueryConfig,
) {
  const limit = params?.limit ?? 12;
  return useInfiniteQuery({
    queryKey: providerKeys.infinite(params),
    initialPageParam: 1,
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? true,
    queryFn: ({ pageParam }) =>
      providerApi.list({
        ...params,
        page: pageParam,
        limit,
      }),
    getNextPageParam: (lastPage) => {
      const meta = lastPage?.meta;
      if (meta && meta.page < meta.totalPages) {
        return meta.page + 1;
      }
      return undefined;
    },
  });
}

export function useProviderDetail(
  providerId: string,
  config?: QueryConfig,
) {
  return useQuery({
    queryKey: providerKeys.detail(providerId),
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? Boolean(providerId),
    queryFn: () => providerApi.detail(providerId),
  });
}
