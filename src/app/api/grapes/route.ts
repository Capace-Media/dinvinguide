import { getGrapes } from "@/lib/api/grapes/get-grapes";
import type { GrapesPage } from "@/lib/api/grapes/get-grapes";
import { GRAPES_PER_PAGE } from "@/lib/api/grapes/grape-list-constants";
import { grapeListParamsSchema } from "@/lib/api/grapes/grape-list-params";
import { parseListParams } from "@/lib/api/list-params";

export type GrapesResponse = { grapes: GrapesPage };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const params = parseListParams(
    grapeListParamsSchema,
    Object.fromEntries(searchParams),
  );
  if (!params) {
    return Response.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const grapes = await getGrapes(params.type, {
    first: GRAPES_PER_PAGE,
    after: params.after,
    search: params.search ?? "",
  });
  if (!grapes) {
    return Response.json({ error: "Failed to fetch" }, { status: 502 });
  }

  return Response.json({ grapes } satisfies GrapesResponse);
}
