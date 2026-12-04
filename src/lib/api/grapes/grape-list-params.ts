import { z } from "zod";
import type { RouteSearchParams } from "@/lib/utils/pagination-search-params";
import { GRAPE_TYPES } from "./grape-list-constants";

const MAX_SEARCH_LENGTH = 100;

const grapeListParamsSchema = z.object({
  type: z.enum(GRAPE_TYPES).optional(),
  after: z.string().min(1).max(200).optional(),
  // An empty search becomes `undefined`, the same as no search.
  search: z
    .string()
    .transform((value) => value.trim().slice(0, MAX_SEARCH_LENGTH) || undefined)
    .optional(),
});

export type GrapeListParams = z.output<typeof grapeListParamsSchema>;

// Turns the query string of `/api/grapes` into validated params, or `null`
// when they are not valid (the route answers 400). The route is public, so the
// client can neither pick a grape type that is not listed nor the page size.
export function parseGrapeListParams(
  searchParams: RouteSearchParams,
): GrapeListParams | null {
  const result = grapeListParamsSchema.safeParse(searchParams);
  return result.success ? result.data : null;
}
