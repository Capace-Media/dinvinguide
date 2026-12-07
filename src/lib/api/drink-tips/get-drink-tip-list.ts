import "server-only";
import type { ListParams } from "@/lib/api/list-params";
import { DRINK_TIPS_PER_PAGE } from "./drink-tip-list-constants";
import { getDrinkTips } from "./get-drink-tips";

export type DrinkTipsPage = NonNullable<
  Awaited<ReturnType<typeof getDrinkTips>>
>;

// One page of drink tips, `null` when WordPress fails.
export function getDrinkTipList({ after, search }: ListParams = {}) {
  return getDrinkTips({
    first: DRINK_TIPS_PER_PAGE,
    after,
    search: search ?? "",
  });
}
