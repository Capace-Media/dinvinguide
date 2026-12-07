import { z } from "zod";
import type { RouteSearchParams } from "@/lib/utils/pagination-search-params";

const MAX_SEARCH_LENGTH = 100;

const supplierListParamsSchema = z.object({
  after: z.string().min(1).max(200).optional(),
  // An empty search becomes `undefined`, the same as no search.
  search: z
    .string()
    .transform((value) => value.trim().slice(0, MAX_SEARCH_LENGTH) || undefined)
    .optional(),
});

export type SupplierListParams = z.output<typeof supplierListParamsSchema>;

// Turns the query string of `/api/suppliers` into validated params, or `null`
// when they are not valid (the route answers 400). The route is public, so the
// client cannot choose the page size.
export function parseSupplierListParams(
  searchParams: RouteSearchParams,
): SupplierListParams | null {
  const result = supplierListParamsSchema.safeParse(searchParams);
  return result.success ? result.data : null;
}
