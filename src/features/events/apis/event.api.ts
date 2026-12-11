import { api } from "@/lib/axios";
import type {
  SuccessApiResponse,
  SuccessListApiResponse,
} from "@/features/core/interface/core.type";
import type {
  DeparturePublicListItem,
  DeparturePublicListQueryParams,
  EventAttributeItem,
  EventDepartureAddonItem,
  EventDepartureListResponse,
  EventDetailResponse,
  EventListQueryParams,
  EventListResponse,
  EventTypeListResponse,
} from "@/features/events/interface/event.type";

export const eventApi = {
  list: async (params?: EventListQueryParams) => {
    const cleanParams: Record<string, unknown> = {};
    if (params) {
      if (params.page) cleanParams.page = params.page;
      if (params.limit) cleanParams.limit = params.limit;
      if (params.search && params.search.trim()) {
        cleanParams.search = params.search.trim();
        cleanParams.searchTarget = params.searchTarget || "name";
      }
      if (params.sort) cleanParams.sort = params.sort;
      if (params.sortTarget) cleanParams.sortTarget = params.sortTarget;
      if (params.tripType && params.tripType !== "ALL") {
        cleanParams.tripType = params.tripType;
      }
      if (params.eventType && params.eventType.length > 0) {
        cleanParams.eventType = params.eventType;
      }
      if (params.destination) {
        cleanParams.destination = params.destination;
      }
      if (params.region && params.region.length > 0) {
        cleanParams.region = params.region;
      }
      if (params.attributes && params.attributes.length > 0) {
        cleanParams.attributes = params.attributes;
      }
      if (params.days) cleanParams.days = params.days;
      if (params.minPrice !== undefined) cleanParams.minPrice = params.minPrice;
      if (params.maxPrice !== undefined) cleanParams.maxPrice = params.maxPrice;
      if (params.dateRangeStart) cleanParams.dateRangeStart = params.dateRangeStart;
      if (params.dateRangeEnd) cleanParams.dateRangeEnd = params.dateRangeEnd;
      if (params.providerId) cleanParams.providerId = params.providerId;
    }

    const { data } = await api.get<SuccessListApiResponse<EventListResponse[]>>(
      "/event",
      {
        params: cleanParams,
        paramsSerializer: { indexes: null },
      },
    );
    return data.body;
  },

  listAllDepartures: async (params?: DeparturePublicListQueryParams) => {
    const cleanParams: Record<string, unknown> = {};
    if (params) {
      if (params.page) cleanParams.page = params.page;
      if (params.limit) cleanParams.limit = params.limit;
      if (params.providerId) cleanParams.providerId = params.providerId;
      if (params.onlyPublic !== undefined) cleanParams.onlyPublic = params.onlyPublic;
      if (params.preset) cleanParams.preset = params.preset;
      if (params.search && params.search.trim()) {
        cleanParams.search = params.search.trim();
        cleanParams.searchTarget = params.searchTarget || "event.name";
      }
      if (params.tripType && params.tripType !== "ALL") {
        cleanParams.tripType = params.tripType;
      }
      if (params.destination) cleanParams.destination = params.destination;
      if (params.eventType && params.eventType.length > 0) {
        cleanParams.eventType = params.eventType;
      }
      if (params.days) cleanParams.days = params.days;
      if (params.minPrice !== undefined) cleanParams.minPrice = params.minPrice;
      if (params.maxPrice !== undefined) cleanParams.maxPrice = params.maxPrice;
      if (params.dateRangeStart) cleanParams.dateRangeStart = params.dateRangeStart;
      if (params.dateRangeEnd) cleanParams.dateRangeEnd = params.dateRangeEnd;
      if (params.sort) cleanParams.sort = params.sort;
      if (params.sortTarget) cleanParams.sortTarget = params.sortTarget;
    }

    const { data } = await api.get<
      SuccessListApiResponse<DeparturePublicListItem[]>
    >("/event/departure/all/", {
      params: cleanParams,
      paramsSerializer: { indexes: null },
    });
    return data.body;
  },

  detail: async (eventId: string) => {
    const { data } = await api.get<SuccessApiResponse<EventDetailResponse>>(
      `/event/${eventId}`,
    );
    return data.body;
  },

  departures: async (eventId: string, params?: Record<string, unknown>) => {
    const { data } = await api.get<
      SuccessListApiResponse<EventDepartureListResponse[]>
    >(`/event/${eventId}/departure`, {
      params,
      paramsSerializer: { indexes: null },
    });
    return data.body;
  },

  types: async (params?: Record<string, unknown>) => {
    const { data } = await api.get<
      SuccessListApiResponse<EventTypeListResponse[]>
    >("/event/type", {
      params: { page: 1, limit: 50, ...params },
      paramsSerializer: { indexes: null },
    });
    return data.body;
  },

  attributes: async (params?: Record<string, unknown>) => {
    const { data } = await api.get<
      SuccessListApiResponse<EventAttributeItem[]>
    >("/event/attribute", {
      params: { limit: 100, ...params },
      paramsSerializer: { indexes: null },
    });
    return data.body;
  },

  providerAddons: async (providerId: string) => {
    const { data } = await api.get<
      SuccessListApiResponse<EventDepartureAddonItem[]>
    >(`/master/addon/provider/${providerId}`, {
      params: { page: 1, limit: 100, sort: "asc" },
      paramsSerializer: { indexes: null },
    });
    return data.body;
  },
};

export default eventApi;
