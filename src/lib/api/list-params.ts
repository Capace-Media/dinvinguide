import { z } from "zod";
import type { RouteSearchParams } from "@/lib/utils/route-search-params";

// The pieces every public list route validates its query string with. A route
// with filters extends `listParamsSchema`; see `docs/list-queries.md`.

const MAX_SEARCH_LENGTH = 100;

// A WordPress cursor (`endCursor` of the previous page).
export const cursor = z.string().min(1).max(200).optional();

// Trimmed and cut at 100 characters. An empty search becomes `undefined`, the
// same as no search.
export const searchTerm = z
  .string()
  .transform((value) => value.trim().slice(0, MAX_SEARCH_LENGTH) || undefined)
  .optional();

// A WordPress slug: lower case letters, digits and hyphens. Not a path and not
// a WordPress id.
export const slug = z.string().regex(/^[a-z0-9-]{1,100}$/);

// A list without filters: a cursor and a search. The page size is fixed on the
// server, so a `first` from the client is dropped.
export const listParamsSchema = z.object({ after: cursor, search: searchTerm });
export type ListParams = z.output<typeof listParamsSchema>;

// The validated params, or `null` when they are not valid (the route answers
// 400 without calling WordPress).
export function parseListParams<TSchema extends z.ZodType>(
  schema: TSchema,
  searchParams: RouteSearchParams,
): z.output<TSchema> | null {
  const result = schema.safeParse(searchParams);
  return result.success ? result.data : null;
}
