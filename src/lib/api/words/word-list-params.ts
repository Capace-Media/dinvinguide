import { z } from "zod";
import type { RouteSearchParams } from "@/lib/utils/pagination-search-params";
import { GLOSSARY_LETTERS } from "./word-list-constants";

const wordListParamsSchema = z.object({
  letter: z.enum(GLOSSARY_LETTERS),
  after: z.string().min(1).max(200).optional(),
});

export type WordListParams = z.output<typeof wordListParamsSchema>;

// Turns the query string of `/api/words` into validated params, or `null` when
// they are not valid (the route answers 400). The route is public, so the
// client can neither pick another WordPress term nor the page size.
export function parseWordListParams(
  searchParams: RouteSearchParams,
): WordListParams | null {
  const result = wordListParamsSchema.safeParse(searchParams);
  return result.success ? result.data : null;
}
