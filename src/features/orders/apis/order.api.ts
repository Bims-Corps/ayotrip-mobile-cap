import { api } from "@/lib/axios";
import type {
  SuccessApiResponse,
  SuccessListApiResponse,
} from "@/features/core/interface/core.type";
import type {
  CreateOrderResponse,
  OrderDetailResponse,
  OrderListQueryParams,
  OrderListResponse,
  OrderResponse,
  OrderTransactionResponse,
  TransactionDetailResponse,
  UserTransactionResyncResponse,
} from "@/features/orders/interface/order.type";
import type {
  CheckoutFormSchemaType,
  OrderCancelFormSchemaType,
} from "@/features/orders/interface/order.schema";

export const orderApi = {
  list: async (params: OrderListQueryParams) => {
    const cleanParams: Record<string, unknown> = {};
    if (params.page) cleanParams.page = params.page;
    if (params.limit) cleanParams.limit = params.limit;
    if (params.sort) cleanParams.sort = params.sort;
    if (params.sortTarget) cleanParams.sortTarget = params.sortTarget;
    if (params.accountId) cleanParams.accountId = params.accountId;
    if (params.status) cleanParams.status = params.status;
    if (params.orderNumber?.trim()) {
      cleanParams.orderNumber = params.orderNumber.trim();
    }
    if (params.search?.trim()) {
      cleanParams.search = params.search.trim();
      cleanParams.searchTarget = params.searchTarget || "orderNumber";
    }

    const { data } = await api.get<SuccessListApiResponse<OrderListResponse[]>>(
      "/order",
      {
        params: cleanParams,
        paramsSerializer: { indexes: null },
      },
    );
    return data.body;
  },

  create: async (payload: CheckoutFormSchemaType) => {
    const { data } = await api.post<SuccessApiResponse<CreateOrderResponse>>(
      "/order",
      payload,
    );
    return data.body;
  },

  detail: async (orderId: string) => {
    const { data } = await api.get<SuccessApiResponse<OrderDetailResponse>>(
      `/order/${orderId}`,
    );
    return data.body;
  },

  checkout: async (orderId: string) => {
    const { data } = await api.post<
      SuccessApiResponse<OrderTransactionResponse>
    >(`/order/${orderId}/checkout`);
    return data.body;
  },

  cancel: async (orderId: string, payload: OrderCancelFormSchemaType) => {
    const { data } = await api.patch<SuccessApiResponse<OrderResponse>>(
      `/order/${orderId}/cancel`,
      {
        orderId,
        reason: payload.reason,
      },
    );
    return data.body;
  },

  transactionDetail: async (transactionId: string) => {
    const { data } = await api.get<
      SuccessApiResponse<TransactionDetailResponse>
    >(`/order/transaction/${transactionId}`);
    return data.body;
  },

  resyncTransaction: async (transactionId: string) => {
    const { data } = await api.post<
      SuccessApiResponse<UserTransactionResyncResponse>
    >(`/order/transaction/${transactionId}/resync`);
    return data.body;
  },

  cancelTransaction: async (transactionId: string, reason?: string) => {
    const { data } = await api.patch<
      SuccessApiResponse<TransactionDetailResponse>
    >(
      `/order/transaction/${transactionId}/cancel`,
      reason ? { reason } : {},
    );
    return data.body;
  },
};

export default orderApi;
