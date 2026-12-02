import { z } from "zod";

export const ListQueryParamsSchema = z.object({
  page: z.preprocess((val) => Number(val ?? 1), z.number().default(1)),
  limit: z.preprocess((val) => Number(val ?? 10), z.number().default(10)),
  search: z.string().optional(),
  searchTarget: z.string().optional(),
  sort: z.enum(["asc", "desc"]).optional().default("desc"),
  sortTarget: z.string().optional(),
});

export type ListQueryParams = z.infer<typeof ListQueryParamsSchema>;
export type ListQueryParamsType = ListQueryParams;
