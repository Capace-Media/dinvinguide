import {
  type DrinkTipsPage,
  getDrinkTipList,
} from "@/lib/api/drink-tips/get-drink-tip-list";
import { listParamsSchema, parseListParams } from "@/lib/api/list-params";

export type DrinkTipsResponse = { drinkTips: DrinkTipsPage };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const params = parseListParams(
    listParamsSchema,
    Object.fromEntries(searchParams),
  );
  if (!params) {
    return Response.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const drinkTips = await getDrinkTipList(params);
  if (!drinkTips) {
    return Response.json({ error: "Failed to fetch" }, { status: 502 });
  }

  return Response.json({ drinkTips } satisfies DrinkTipsResponse);
}
