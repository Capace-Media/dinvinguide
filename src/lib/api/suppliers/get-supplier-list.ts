import "server-only";
import type { ListParams } from "@/lib/api/list-params";
import { getSuppliers } from "./get-suppliers";
import { SUPPLIERS_PER_PAGE } from "./supplier-list-constants";

export type SuppliersPage = NonNullable<
  Awaited<ReturnType<typeof getSuppliers>>
>;

// One page of suppliers (importers), `null` when WordPress fails.
export function getSupplierList({ after, search }: ListParams = {}) {
  return getSuppliers({
    first: SUPPLIERS_PER_PAGE,
    after,
    search: search ?? "",
  });
}
