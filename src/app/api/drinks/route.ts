import { listParamsSchema, parseListParams } from "@/lib/api/list-params";
import { type DrinksPage, getDrinkList } from "@/lib/api/drinks/get-drink-list";

export type DrinksResponse = { drinks: DrinksPage };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const params = parseListParams(
    listParamsSchema,
    Object.fromEntries(searchParams),
  );
  if (!params) {
    return Response.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const drinks = await getDrinkList(params);
  if (!drinks) {
    return Response.json({ error: "Failed to fetch" }, { status: 502 });
  }

  return Response.json({ drinks } satisfies DrinksResponse);
}
