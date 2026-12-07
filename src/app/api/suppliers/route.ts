import {
  getSupplierList,
  type SuppliersPage,
} from "@/lib/api/suppliers/get-supplier-list";
import { listParamsSchema, parseListParams } from "@/lib/api/list-params";

export type SuppliersResponse = { suppliers: SuppliersPage };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const params = parseListParams(
    listParamsSchema,
    Object.fromEntries(searchParams),
  );
  if (!params) {
    return Response.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const suppliers = await getSupplierList(params);
  if (!suppliers) {
    return Response.json({ error: "Failed to fetch" }, { status: 502 });
  }

  return Response.json({ suppliers } satisfies SuppliersResponse);
}
