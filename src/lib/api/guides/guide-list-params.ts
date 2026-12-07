import { z } from "zod";
import { listParamsSchema, slug } from "@/lib/api/list-params";
import { GUIDE_KEYS } from "./guide-list-constants";

// An empty search becomes `undefined` (see `searchTerm`), which matters here:
// WordPress ignores the parent filter when it receives `search: ""`.
// The query string of `/api/guides`; parse it with `parseListParams`.
export const guideListParamsSchema = listParamsSchema
  .extend({
    guide: z.enum(GUIDE_KEYS),
    // The slug of a wine atlas page whose child pages to list. A slug, never a
    // WordPress id, so the client cannot point the route at another page.
    parent: slug.optional(),
  })
  .refine((params) => !params.parent || params.guide === "atlas")
  // The child pages of one page are listed without a search.
  .refine((params) => !params.parent || !params.search);

export type GuideListParams = z.output<typeof guideListParamsSchema>;
