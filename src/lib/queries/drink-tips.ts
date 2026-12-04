import type { DrinkTipsPage } from "@/lib/api/drink-tips/get-drink-tip-list";
import { DRINK_TIPS_PER_PAGE } from "@/lib/api/drink-tips/drink-tip-list-constants";
import { connectionQueryOptions } from "@/lib/queries/connection-query";

// `fetchPage` is for the server prefetch, which reads WordPress directly.
export function drinkTipsQueryOptions(
  filters: { search?: string } = {},
  fetchPage?: (request: { after?: string }) => Promise<DrinkTipsPage>,
) {
  return connectionQueryOptions<DrinkTipsPage>({
    name: "drink-tips",
    endpoint: "/api/drink-tips",
    responseKey: "drinkTips",
    pageSize: DRINK_TIPS_PER_PAGE,
    filters,
    fetchPage,
  });
}
