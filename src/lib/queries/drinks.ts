import { DRINKS_PER_PAGE } from "@/lib/api/drinks/drink-list-constants";
import type { DrinksPage } from "@/lib/api/drinks/get-drink-list";
import { connectionQueryOptions } from "@/lib/queries/connection-query";

// `fetchPage` is for the server prefetch, which reads WordPress directly.
export function drinksQueryOptions(
  filters: { search?: string } = {},
  fetchPage?: (request: { after?: string }) => Promise<DrinksPage>,
) {
  return connectionQueryOptions<DrinksPage>({
    name: "drinks",
    endpoint: "/api/drinks",
    responseKey: "drinks",
    pageSize: DRINKS_PER_PAGE,
    filters,
    fetchPage,
  });
}
