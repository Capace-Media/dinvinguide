import type { GrapesPage } from "@/lib/api/grapes/get-grapes";
import {
  GRAPES_PER_PAGE,
  type GrapeType,
} from "@/lib/api/grapes/grape-list-constants";
import { connectionQueryOptions } from "@/lib/queries/connection-query";

// `fetchPage` is for the server prefetch, which reads WordPress directly.
export function grapesQueryOptions(
  filters: { type?: GrapeType; search?: string } = {},
  fetchPage?: (request: { after?: string }) => Promise<GrapesPage>,
) {
  return connectionQueryOptions<GrapesPage>({
    name: "grapes",
    endpoint: "/api/grapes",
    responseKey: "grapes",
    pageSize: GRAPES_PER_PAGE,
    filters,
    fetchPage,
  });
}
