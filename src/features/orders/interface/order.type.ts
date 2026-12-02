export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "CANCELLED"
  | "EXPIRED"
  | "REFUNDED";

export type TransactionStatus =
  | "INITIATED"
  | "PENDING"
  | "SUCCESS"
  | "FAILED"
  | "EXPIRED"
  | "CANCELLED"
  | "REFUNDED";

export type EventCheckoutTypeValue = "EVENT" | "ADDON";

export interface OrderResponse {
  id: string;
  accountId: string;
  orderNumber: string;
  status: OrderStatus | string;
  subTotal: string;
  discountAmount: string;
  taxAmount: string;
  totalAmount: string;
  expiredAt: string;
  paidAt?: string | null;
  cancelledAt?: string | null;
  cancelledReason?: string | null;
  cancelledBy?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string | null;
}

export interface OrderListItemSummary {
  id: string;
  type: EventCheckoutTypeValue | string;
  orderName: string;
  eventName: string;
  providerName: string;
  eventStartDate: string | null;
  eventEndDate: string | null;
  quantity: number;
  eventDepartureId: string;
  addonId: number | null;
  eventDeparture?: {
    id: string;
    eventId: string;
    tripType: string;
    startDate: string;
    endDate: string;
    duration: number;
  } | null;
}

export interface OrderListResponse extends OrderResponse {
  orderItems?: OrderListItemSummary[];
}

export interface CreateOrderResponse extends OrderResponse {}

export interface OrderAddonDetail {
  id: number;
  addonId: string;
  providerId: string;
  name: string;
  price: string;
  gallery: string[];
  description?: string;
  createdAt: string;
  updatedAt?: string | null;
}

export interface OrderItemDetail {
  id: string;
  orderId: string;
  eventDepartureId: string;
  addonId?: number | null;
  type: EventCheckoutTypeValue | string;
  message?: string | null;
  orderName: string;
  eventName: string;
  providerName: string;
  eventStartDate?: string | null;
  eventEndDate?: string | null;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  createdAt: string;
  updatedAt?: string | null;
  eventDeparture?: {
    id: string;
    eventId: string;
    tripType: string;
    seatAvailable: number;
    startDate: string;
    endDate: string;
    duration: number;
    isActive: boolean;
    isFull: boolean;
    price: string;
    createdAt: string;
    updatedAt?: string | null;
  } | null;
  addon?: OrderAddonDetail | null;
}

export interface OrderAccountDetail {
  id: string;
  email: string;
  username: string;
  phoneNumber?: string | null;
  profile?: {
    displayName: string;
    avatarUrl?: string | null;
  } | null;
}

export interface OrderTransactionResponse {
  id: string;
  orderId: string;
  status: TransactionStatus | string;
  paymentMethod?: string | null;
  gatewayOrderId?: string | null;
  gatewayPaymentId?: string | null;
  gatewayToken: string;
  gatewayRedirectUrl: string;
  requestRaw: unknown;
  amount: string;
  currency: string;
  paymentCode?: string | null;
  paymentExpireAt: string;
  initiatedAt: string;
  paidAt?: string | null;
  failedAt?: string | null;
  expiredAt?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string | null;
}

export interface OrderDetailResponse extends OrderResponse {
  account?: OrderAccountDetail | null;
  orderItems: OrderItemDetail[];
  transactions: OrderTransactionResponse[];
}

export interface TransactionLogResponse {
  id: string;
  transactionId: string;
  eventType?: string | null;
  statusFrom: TransactionStatus | string;
  statusTo: TransactionStatus | string;
  payloadRaw: unknown;
  message?: string | null;
  receatedAt: string;
}

export interface TransactionDetailResponse extends OrderTransactionResponse {
  order?: OrderDetailResponse;
  transactionLogs?: TransactionLogResponse[];
}

export type ResyncSingleOutcome =
  | "updated"
  | "unchanged"
  | "not_found_on_gateway"
  | "error";

export interface UserTransactionResyncResponse {
  outcome: ResyncSingleOutcome;
  changed: boolean;
  message: string;
  transaction: TransactionDetailResponse;
}

export interface OrderListQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  searchTarget?: string;
  sort?: "asc" | "desc";
  sortTarget?: string;
  accountId?: string;
  departureId?: string;
  active?: boolean;
  orderNumber?: string;
  status?: OrderStatus;
}
