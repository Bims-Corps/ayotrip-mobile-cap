import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { eventApi } from "@/features/events/apis/event.api";
import type {
  DeparturePublicListQueryParams,
  EventListQueryParams,
} from "@/features/events/interface/event.type";
import type { QueryConfig } from "@/features/core/interface/core.type";
import { STALE_TIME } from "@/utils/config";

export const eventKeys = {
  all: ["events"] as const,
  list: (params?: EventListQueryParams) => ["events", params] as const,
  infiniteList: (params?: Omit<EventListQueryParams, "page">) =>
    ["events", "infinite", params] as const,
  allDepartures: (params?: DeparturePublicListQueryParams) =>
    ["event-departures", "all", params] as const,
  infiniteDepartures: (params?: Omit<DeparturePublicListQueryParams, "page">) =>
    ["event-departures", "infinite", params] as const,
  detail: (eventId: string) => ["event", eventId] as const,
  departures: (eventId: string, params?: Record<string, unknown>) =>
    ["event", eventId, "departures", params] as const,
  types: ["event-types"] as const,
  attributes: ["event-attributes"] as const,
  providerAddons: (providerId: string) =>
    ["provider-addons", providerId] as const,
};

export function useEventList(
  params?: EventListQueryParams,
  config?: QueryConfig,
) {
  return useQuery({
    queryKey: eventKeys.list(params),
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? true,
    placeholderData: keepPreviousData,
    queryFn: () => eventApi.list(params),
  });
}

export function useInfiniteEventList(
  params?: Omit<EventListQueryParams, "page">,
  config?: QueryConfig,
) {
  const limit = params?.limit ?? 10;
  return useInfiniteQuery({
    queryKey: eventKeys.infiniteList(params),
    initialPageParam: 1,
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? true,
    queryFn: ({ pageParam }) =>
      eventApi.list({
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

export function useDepartureList(
  params?: DeparturePublicListQueryParams,
  config?: QueryConfig,
) {
  return useQuery({
    queryKey: eventKeys.allDepartures(params),
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? true,
    placeholderData: keepPreviousData,
    queryFn: () => eventApi.listAllDepartures(params),
  });
}

export function useInfiniteDepartureList(
  params?: Omit<DeparturePublicListQueryParams, "page">,
  config?: QueryConfig,
) {
  const limit = params?.limit ?? 10;
  return useInfiniteQuery({
    queryKey: eventKeys.infiniteDepartures(params),
    initialPageParam: 1,
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? true,
    queryFn: ({ pageParam }) =>
      eventApi.listAllDepartures({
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

export function useEventDetail(eventId: string, config?: QueryConfig) {
  return useQuery({
    queryKey: eventKeys.detail(eventId),
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? Boolean(eventId),
    queryFn: () => eventApi.detail(eventId),
  });
}

export function useEventDepartures(
  eventId: string,
  params?: Record<string, unknown>,
  config?: QueryConfig,
) {
  return useQuery({
    queryKey: eventKeys.departures(eventId, params),
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? Boolean(eventId),
    queryFn: () => eventApi.departures(eventId, params),
  });
}

export function useEventTypes(config?: QueryConfig) {
  return useQuery({
    queryKey: eventKeys.types,
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? true,
    queryFn: () => eventApi.types(),
  });
}

export function useEventAttributes(config?: QueryConfig) {
  return useQuery({
    queryKey: eventKeys.attributes,
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? true,
    queryFn: () => eventApi.attributes(),
  });
}

export function useProviderAddons(providerId: string, config?: QueryConfig) {
  return useQuery({
    queryKey: eventKeys.providerAddons(providerId),
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? Boolean(providerId),
    queryFn: () => eventApi.providerAddons(providerId),
  });
}
