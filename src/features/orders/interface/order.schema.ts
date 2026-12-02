import { z } from "zod";
import { ListQueryParamsSchema } from "@/features/core/interface/core.schema";

export const EventCheckoutType = {
  EVENT: "EVENT",
  ADDON: "ADDON",
} as const;

export const OrderStatusValues = [
  "PENDING",
  "PAID",
  "CANCELLED",
  "EXPIRED",
  "REFUNDED",
] as const;

export const checkoutEventSchema = z.object({
  type: z.literal(EventCheckoutType.EVENT),
  eventDepartureId: z.string().min(1),
  quantity: z.number().positive(),
  message: z.string().max(255).optional(),
});
export type CheckoutEventSchemaType = z.infer<typeof checkoutEventSchema>;

export const checkoutAddonSchema = checkoutEventSchema
  .omit({ type: true })
  .extend({
    type: z.literal(EventCheckoutType.ADDON),
    addonId: z.number().positive(),
  });
export type CheckoutAddonSchemaType = z.infer<typeof checkoutAddonSchema>;

export const checkoutFormSchema = z.object({
  accountId: z.string().min(1),
  items: z.array(z.union([checkoutEventSchema, checkoutAddonSchema])).min(1),
});
export type CheckoutFormSchemaType = z.infer<typeof checkoutFormSchema>;

export const orderListQuerySchema = ListQueryParamsSchema.extend({
  accountId: z.string().optional(),
  departureId: z.string().optional(),
  active: z.boolean().optional(),
  orderNumber: z.string().optional(),
  status: z.enum(OrderStatusValues).optional(),
});
export type OrderListQuerySchemaType = z.infer<typeof orderListQuerySchema>;

export const orderCancelFormSchema = z.object({
  orderId: z.string().optional(),
  reason: z
    .string()
    .trim()
    .min(3, "Alasan pembatalan minimal 3 karakter")
    .max(255, "Alasan maksimal 255 karakter"),
});
export type OrderCancelFormSchemaType = z.infer<typeof orderCancelFormSchema>;
