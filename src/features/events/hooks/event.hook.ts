import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import {
  eventApi,
  eventEngagementApi,
} from "@/features/events/apis/event.api";
import {
  extractApiErrorMessage,
  type QueryConfig,
} from "@/features/core/interface/core.type";
import type {
  DeparturePublicListQueryParams,
  EventListQueryParams,
} from "@/features/events/interface/event.type";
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

export const eventEngagementKeys = {
  likedIds: ["event-likes", "ids"] as const,
  likedList: (params?: Record<string, unknown>) =>
    ["event-likes", "list", params] as const,
  collections: (params?: Record<string, unknown>) =>
    ["event-collections", params] as const,
  collectionDetail: (collectionId: string, params?: Record<string, unknown>) =>
    ["event-collection", collectionId, params] as const,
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

export function useLikedEventIds(config?: QueryConfig) {
  return useQuery({
    queryKey: eventEngagementKeys.likedIds,
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? true,
    queryFn: () => eventEngagementApi.likedIds(),
  });
}

export function useLikedEvents(
  params?: {
    page?: number;
    limit?: number;
    sort?: "asc" | "desc";
    search?: string;
  },
  config?: QueryConfig,
) {
  return useQuery({
    queryKey: eventEngagementKeys.likedList(params),
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? true,
    queryFn: () => eventEngagementApi.listLiked(params),
  });
}

export function useToggleEventLike() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      eventId,
      action = "toggle",
    }: {
      eventId: string;
      action?: "toggle" | "like" | "unlike";
    }) => eventEngagementApi.toggleLike(eventId, action),
    onError: (error: unknown) => {
      toast.error(
        extractApiErrorMessage(error, "Gagal memperbarui status suka."),
      );
    },
    onSuccess: (res, variables) => {
      queryClient.invalidateQueries({
        queryKey: eventKeys.detail(variables.eventId),
      });
      queryClient.invalidateQueries({ queryKey: eventKeys.all });
      queryClient.invalidateQueries({ queryKey: ["event-likes"] });
      toast.success(
        res.data.isLiked
          ? "Event ditambahkan ke Disukai!"
          : "Dihapus dari daftar Disukai.",
      );
    },
  });
}

export function useEventCollections(
  params?: {
    page?: number;
    limit?: number;
    sort?: "asc" | "desc";
    search?: string;
    eventId?: string;
  },
  config?: QueryConfig,
) {
  return useQuery({
    queryKey: eventEngagementKeys.collections(params),
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? true,
    queryFn: () => eventEngagementApi.listCollections(params),
  });
}

export function useEventCollectionDetail(
  collectionId: string,
  params?: {
    page?: number;
    limit?: number;
    sort?: "asc" | "desc";
    search?: string;
  },
  config?: QueryConfig,
) {
  return useQuery({
    queryKey: eventEngagementKeys.collectionDetail(collectionId, params),
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: Boolean(collectionId) && (config?.enabled ?? true),
    queryFn: () => eventEngagementApi.collectionDetail(collectionId, params),
  });
}

export function useCreateEventCollection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { title: string; description?: string }) =>
      eventEngagementApi.createCollection(payload),
    onError: (error: unknown) => {
      toast.error(
        extractApiErrorMessage(error, "Gagal membuat koleksi baru."),
      );
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["event-collections"] });
      toast.success(`Koleksi "${res.data.title}" berhasil dibuat.`);
    },
  });
}

export function useUpdateEventCollection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      collectionId,
      payload,
    }: {
      collectionId: string;
      payload: { title?: string; description?: string | null };
    }) => eventEngagementApi.updateCollection(collectionId, payload),
    onError: (error: unknown) => {
      toast.error(
        extractApiErrorMessage(error, "Gagal memperbarui koleksi."),
      );
    },
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({ queryKey: ["event-collections"] });
      queryClient.invalidateQueries({
        queryKey: ["event-collection", variables.collectionId],
      });
      toast.success("Koleksi berhasil diperbarui.");
    },
  });
}

export function useDeleteEventCollection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (collectionId: string) =>
      eventEngagementApi.deleteCollection(collectionId),
    onError: (error: unknown) => {
      toast.error(extractApiErrorMessage(error, "Gagal menghapus koleksi."));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["event-collections"] });
      queryClient.invalidateQueries({ queryKey: eventKeys.all });
      toast.success("Koleksi berhasil dihapus.");
    },
  });
}

export function useAddEventToCollection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      collectionId,
      eventId,
    }: {
      collectionId: string;
      eventId: string;
    }) => eventEngagementApi.addToCollection(collectionId, eventId),
    onError: (error: unknown) => {
      toast.error(
        extractApiErrorMessage(error, "Gagal menyimpan ke koleksi."),
      );
    },
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({ queryKey: ["event-collections"] });
      queryClient.invalidateQueries({
        queryKey: ["event-collection", variables.collectionId],
      });
      queryClient.invalidateQueries({
        queryKey: eventKeys.detail(variables.eventId),
      });
      toast.success("Event disimpan ke koleksi!");
    },
  });
}

export function useRemoveEventFromCollection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      collectionId,
      eventId,
    }: {
      collectionId: string;
      eventId: string;
    }) => eventEngagementApi.removeFromCollection(collectionId, eventId),
    onError: (error: unknown) => {
      toast.error(
        extractApiErrorMessage(error, "Gagal menghapus dari koleksi."),
      );
    },
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({ queryKey: ["event-collections"] });
      queryClient.invalidateQueries({
        queryKey: ["event-collection", variables.collectionId],
      });
      queryClient.invalidateQueries({
        queryKey: eventKeys.detail(variables.eventId),
      });
      toast.success("Event dihapus dari koleksi.");
    },
  });
}
