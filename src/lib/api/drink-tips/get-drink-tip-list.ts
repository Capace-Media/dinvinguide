import "server-only";
import { DRINK_TIPS_PER_PAGE } from "./drink-tip-list-constants";
import type { DrinkTipListParams } from "./drink-tip-list-params";
import { getDrinkTips } from "./get-drink-tips";

export type DrinkTipsPage = NonNullable<
  Awaited<ReturnType<typeof getDrinkTips>>
>;

// One page of drink tips, `null` when WordPress fails.
export function getDrinkTipList({ after, search }: DrinkTipListParams = {}) {
  return getDrinkTips({
    first: DRINK_TIPS_PER_PAGE,
    after,
    search: search ?? "",
  });
}
