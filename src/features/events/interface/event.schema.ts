import { z } from "zod";
import { ListQueryParamsSchema } from "@/features/core/interface/core.schema";

export const tripTypeEnum = ["OPEN_TRIP", "PRIVATE_TRIP", "GENERAL"] as const;

export const eventListQuerySchema = ListQueryParamsSchema.extend({
  tripType: z.enum(tripTypeEnum).optional(),
  eventType: z.array(z.string()).optional(),
  destination: z.string().optional(),
  region: z.array(z.string()).optional(),
  days: z.number().optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  providerId: z.string().optional(),
});

export type EventListQuerySchemaType = z.infer<typeof eventListQuerySchema>;
