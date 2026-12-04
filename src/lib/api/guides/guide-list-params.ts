import { z } from "zod";
import type { RouteSearchParams } from "@/lib/utils/pagination-search-params";
import { GUIDE_KEYS } from "./guide-list-constants";

const MAX_SEARCH_LENGTH = 100;

const guideListParamsSchema = z
  .object({
    guide: z.enum(GUIDE_KEYS),
    // The slug of a wine atlas page whose child pages to list. A slug, never a
    // WordPress id, so the client cannot point the route at another page.
    parent: z
      .string()
      .regex(/^[a-z0-9-]{1,100}$/)
      .optional(),
    after: z.string().min(1).max(200).optional(),
    // An empty search becomes `undefined`: WordPress ignores the parent filter
    // when it receives `search: ""`.
    search: z
      .string()
      .transform(
        (value) => value.trim().slice(0, MAX_SEARCH_LENGTH) || undefined,
      )
      .optional(),
  })
  .refine((params) => !params.parent || params.guide === "atlas")
  // The child pages of one page are listed without a search.
  .refine((params) => !params.parent || !params.search);

export type GuideListParams = z.output<typeof guideListParamsSchema>;

// Turns the query string of `/api/guides` into validated params, or `null`
// when they are not valid (the route answers 400). The route is public, so
// the client can neither pick a WordPress page nor the page size.
export function parseGuideListParams(
  searchParams: RouteSearchParams,
): GuideListParams | null {
  const result = guideListParamsSchema.safeParse(searchParams);
  return result.success ? result.data : null;
}
