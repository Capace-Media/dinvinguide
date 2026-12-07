import "server-only";
import { getSuppliers } from "./get-suppliers";
import { SUPPLIERS_PER_PAGE } from "./supplier-list-constants";
import type { SupplierListParams } from "./supplier-list-params";

export type SuppliersPage = NonNullable<
  Awaited<ReturnType<typeof getSuppliers>>
>;

// One page of suppliers (importers), `null` when WordPress fails.
export function getSupplierList({ after, search }: SupplierListParams = {}) {
  return getSuppliers({
    first: SUPPLIERS_PER_PAGE,
    after,
    search: search ?? "",
  });
}
