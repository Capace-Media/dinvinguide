import type { SuppliersPage } from "@/lib/api/suppliers/get-supplier-list";
import { SUPPLIERS_PER_PAGE } from "@/lib/api/suppliers/supplier-list-constants";
import { connectionQueryOptions } from "@/lib/queries/connection-query";

// `fetchPage` is for the server prefetch, which reads WordPress directly.
export function suppliersQueryOptions(
  filters: { search?: string } = {},
  fetchPage?: (request: { after?: string }) => Promise<SuppliersPage>,
) {
  return connectionQueryOptions<SuppliersPage>({
    name: "suppliers",
    endpoint: "/api/suppliers",
    responseKey: "suppliers",
    pageSize: SUPPLIERS_PER_PAGE,
    filters,
    fetchPage,
  });
}
