import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import type { QueryConfig } from "@/features/core/interface/core.type";
import {
  destinationApi,
  regionApi,
} from "@/features/destinations/apis/destination.api";
import type { DestinationListQueryParams } from "@/features/destinations/interface/destination.type";
import { STALE_TIME } from "@/utils/config";

export const destinationKeys = {
  all: ["destinations"] as const,
  list: (params?: DestinationListQueryParams) =>
    ["destinations", "list", params] as const,
  infinite: (params?: Omit<DestinationListQueryParams, "page">) =>
    ["destinations", "infinite", params] as const,
  detail: (destinationId: string) =>
    ["destinations", "detail", destinationId] as const,
};

export const regionKeys = {
  provinces: (params?: Record<string, unknown>) =>
    ["regions", "provinces", params] as const,
  regencies: (params?: Record<string, unknown>) =>
    ["regions", "regencies", params] as const,
};

export function useDestinationList(
  params?: DestinationListQueryParams,
  config?: QueryConfig,
) {
  return useQuery({
    queryKey: destinationKeys.list(params),
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? true,
    placeholderData: keepPreviousData,
    queryFn: () => destinationApi.list(params),
  });
}

export function useInfiniteDestinationList(
  params?: Omit<DestinationListQueryParams, "page">,
  config?: QueryConfig,
) {
  const limit = params?.limit ?? 12;
  return useInfiniteQuery({
    queryKey: destinationKeys.infinite(params),
    initialPageParam: 1,
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? true,
    queryFn: ({ pageParam }) =>
      destinationApi.list({
        ...params,
        page: pageParam,
        limit,
      }),
    getNextPageParam: (lastPage) => {
      const meta = lastPage?.meta;
      if (meta && meta.page < meta.totalPages) {
        return meta.page + 1;
      }
      if (!meta && Array.isArray(lastPage?.data) && lastPage.data.length >= limit) {
        return undefined;
      }
      return undefined;
    },
  });
}

export function useDestinationDetail(
  destinationId: string,
  config?: QueryConfig,
) {
  return useQuery({
    queryKey: destinationKeys.detail(destinationId),
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? Boolean(destinationId),
    queryFn: () => destinationApi.detail(destinationId),
  });
}

export function useProvinceById(id?: string) {
  return useQuery({
    queryKey: regionKeys.provinces({ id }),
    enabled: Boolean(id),
    staleTime: STALE_TIME * 5,
    queryFn: async () => {
      const res = await regionApi.provinces({ id, limit: 1 });
      return res.data?.[0] ?? null;
    },
  });
}

export function useRegencyById(id?: string) {
  return useQuery({
    queryKey: regionKeys.regencies({ id }),
    enabled: Boolean(id),
    staleTime: STALE_TIME * 5,
    queryFn: async () => {
      const res = await regionApi.regencies({ id, limit: 1 });
      return res.data?.[0] ?? null;
    },
  });
}
