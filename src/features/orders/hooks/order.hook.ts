import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import orderApi from "@/features/orders/apis/order.api";
import { eventKeys } from "@/features/events/hooks/event.hook";
import {
  extractApiErrorMessage,
  type QueryConfig,
} from "@/features/core/interface/core.type";
import type { OrderListQueryParams } from "@/features/orders/interface/order.type";
import type {
  CheckoutFormSchemaType,
  OrderCancelFormSchemaType,
} from "@/features/orders/interface/order.schema";
import { STALE_TIME } from "@/utils/config";
import { getCurrentAccountId, hasValidAuthSession } from "@/utils/token";

export const orderKeys = {
  all: ["orders"] as const,
  lists: () => [...orderKeys.all, "list"] as const,
  list: (params?: OrderListQueryParams) =>
    [...orderKeys.lists(), params] as const,
  details: () => [...orderKeys.all, "detail"] as const,
  detail: (orderId: string) => ["order", orderId] as const,
  transactions: () => [...orderKeys.all, "transaction"] as const,
  transactionDetail: (transactionId: string) =>
    ["order", "transaction", transactionId] as const,
};

export function useMyOrders(
  params?: Omit<OrderListQueryParams, "accountId">,
  config?: QueryConfig,
) {
  const accountId = getCurrentAccountId();
  const isLoggedIn = hasValidAuthSession();
  const mergedParams: OrderListQueryParams = {
    page: 1,
    limit: 10,
    sort: "desc",
    sortTarget: "createdAt",
    ...params,
    accountId: accountId || undefined,
  };

  return useQuery({
    queryKey: orderKeys.list(mergedParams),
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: (config?.enabled ?? true) && Boolean(accountId) && isLoggedIn,
    placeholderData: keepPreviousData,
    refetchInterval: config?.refetchInterval,
    queryFn: () => orderApi.list(mergedParams),
  });
}

export function useOrderDetail(orderId: string, config?: QueryConfig) {
  const enabled = (config?.enabled ?? true) && Boolean(orderId);
  return useQuery({
    queryKey: orderKeys.detail(orderId),
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? 0,
    enabled,
    refetchInterval: config?.refetchInterval,
    queryFn: () => orderApi.detail(orderId),
  });
}

export function useTransactionDetail(
  transactionId?: string | null,
  config?: QueryConfig,
) {
  const txId = transactionId || "";
  const enabled = (config?.enabled ?? true) && Boolean(txId);
  return useQuery({
    queryKey: orderKeys.transactionDetail(txId),
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? 0,
    enabled,
    refetchInterval: config?.refetchInterval,
    queryFn: () => orderApi.transactionDetail(txId),
  });
}

export function useOrderCreate() {
  const queryClient = useQueryClient();
  const TOAST_ID = "create-order-toast";

  return useMutation({
    mutationFn: (payload: CheckoutFormSchemaType) => orderApi.create(payload),
    onMutate: () => {
      toast.loading("Membuat pesanan Anda...", { id: TOAST_ID });
    },
    onError: (error: unknown) => {
      toast.error("Gagal Membuat Pesanan", {
        id: TOAST_ID,
        description: extractApiErrorMessage(
          error,
          "Kursi mungkin sudah penuh atau jadwal tidak tersedia.",
        ),
      });
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      queryClient.invalidateQueries({ queryKey: eventKeys.all });
      toast.success("Pesanan Berhasil Dibuat", {
        id: TOAST_ID,
        description: res?.data?.orderNumber
          ? `Nomor order ${res.data.orderNumber}. Silakan lanjutkan pembayaran.`
          : "Silakan lanjutkan ke pembayaran.",
      });
    },
  });
}

export function useOrderCheckout(defaultOrderId?: string) {
  const queryClient = useQueryClient();
  const TOAST_ID = "checkout-order-toast";

  return useMutation({
    mutationFn: (orderIdArg?: string) => {
      const targetOrderId = orderIdArg || defaultOrderId;
      if (!targetOrderId) {
        throw new Error("Order ID diperlukan untuk checkout.");
      }
      return orderApi.checkout(targetOrderId);
    },
    onMutate: () => {
      toast.loading("Menyiapkan tautan pembayaran...", {
        id: TOAST_ID,
      });
    },
    onError: (error: unknown) => {
      toast.error("Gagal Memproses Pembayaran", {
        id: TOAST_ID,
        description: extractApiErrorMessage(
          error,
          "Tidak dapat memproses pembayaran saat ini.",
        ),
      });
    },
    onSuccess: (_res, orderIdArg) => {
      const targetOrderId = orderIdArg || defaultOrderId;
      if (targetOrderId) {
        queryClient.invalidateQueries({
          queryKey: orderKeys.detail(targetOrderId),
        });
      }
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      toast.success("Link Pembayaran Siap", {
        id: TOAST_ID,
        description: "Silakan selesaikan pembayaran pada halaman pembayaran.",
      });
    },
  });
}

export function useOrderCancel(defaultOrderId?: string) {
  const queryClient = useQueryClient();
  const TOAST_ID = "cancel-order-toast";

  return useMutation({
    mutationFn: (variables: {
      orderId?: string;
      payload: OrderCancelFormSchemaType;
    }) => {
      const targetOrderId =
        variables.orderId || defaultOrderId || variables.payload.orderId;
      if (!targetOrderId) {
        throw new Error("Order ID diperlukan untuk pembatalan.");
      }
      return orderApi.cancel(targetOrderId, variables.payload);
    },
    onMutate: () => {
      toast.loading("Membatalkan pesanan...", { id: TOAST_ID });
    },
    onError: (error: unknown) => {
      toast.error("Gagal Membatalkan Pesanan", {
        id: TOAST_ID,
        description: extractApiErrorMessage(
          error,
          "Hanya pesanan berstatus PENDING yang dapat dibatalkan.",
        ),
      });
    },
    onSuccess: (_res, variables) => {
      const targetOrderId =
        variables.orderId || defaultOrderId || variables.payload.orderId;
      if (targetOrderId) {
        queryClient.invalidateQueries({
          queryKey: orderKeys.detail(targetOrderId),
        });
      }
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      toast.success("Pesanan Dibatalkan", {
        id: TOAST_ID,
        description: "Pesanan Anda telah berhasil dibatalkan.",
      });
    },
  });
}

export function useTransactionResync(orderId?: string, silent = false) {
  const queryClient = useQueryClient();
  const TOAST_ID = "resync-tx-toast";

  return useMutation({
    mutationFn: (transactionId: string) =>
      orderApi.resyncTransaction(transactionId),
    onMutate: () => {
      if (!silent) {
        toast.loading("Mengecek status pembayaran...", {
          id: TOAST_ID,
        });
      }
    },
    onError: (error: unknown) => {
      if (!silent) {
        toast.error("Gagal Sinkronisasi Status", {
          id: TOAST_ID,
          description: extractApiErrorMessage(
            error,
            "Tidak dapat memeriksa status transaksi saat ini.",
          ),
        });
      }
    },
    onSuccess: (res, transactionId) => {
      const targetOrderId = orderId || res?.data?.transaction?.orderId;
      if (targetOrderId) {
        queryClient.invalidateQueries({
          queryKey: orderKeys.detail(targetOrderId),
        });
      }
      queryClient.invalidateQueries({
        queryKey: orderKeys.transactionDetail(transactionId),
      });
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: eventKeys.all });

      if (!silent) {
        const info = res?.data;
        if (info?.transaction?.order?.status === "PAID") {
          toast.success("Pembayaran Diterima!", {
            id: TOAST_ID,
            description: "Status pesanan kini PAID. E-Ticket Anda sudah siap!",
          });
        } else {
          toast.info(
            info?.changed
              ? "Status Transaksi Diperbarui"
              : "Status Sudah Sinkron",
            {
              id: TOAST_ID,
              description: info?.message || "Sinkronisasi selesai.",
            },
          );
        }
      }
    },
  });
}

export function useTransactionCancel(orderId?: string) {
  const queryClient = useQueryClient();
  const TOAST_ID = "cancel-tx-toast";

  return useMutation({
    mutationFn: (variables: { transactionId: string; reason?: string }) =>
      orderApi.cancelTransaction(variables.transactionId, variables.reason),
    onMutate: () => {
      toast.loading("Membatalkan metode pembayaran...", { id: TOAST_ID });
    },
    onError: (error: unknown) => {
      toast.error("Gagal Membatalkan Metode Pembayaran", {
        id: TOAST_ID,
        description: extractApiErrorMessage(
          error,
          "Transaksi pembayaran tidak dapat dibatalkan.",
        ),
      });
    },
    onSuccess: (res, variables) => {
      const targetOrderId = orderId || res?.data?.orderId;
      if (targetOrderId) {
        queryClient.invalidateQueries({
          queryKey: orderKeys.detail(targetOrderId),
        });
      }
      queryClient.invalidateQueries({
        queryKey: orderKeys.transactionDetail(variables.transactionId),
      });
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      toast.success("Metode Pembayaran Dibatalkan", {
        id: TOAST_ID,
        description:
          "Silakan pilih metode pembayaran baru melalui tombol Bayar Sekarang.",
      });
    },
  });
}
