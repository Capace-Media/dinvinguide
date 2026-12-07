import "server-only";
import type { ListParams } from "@/lib/api/list-params";
import { DRINKS_PER_PAGE } from "./drink-list-constants";
import { getDrinks } from "./get-drinks";

export type DrinksPage = NonNullable<Awaited<ReturnType<typeof getDrinks>>>;

// One page of the drinks the editors have tested, `null` when WordPress fails.
export function getDrinkList({ after, search }: ListParams = {}) {
  return getDrinks({ first: DRINKS_PER_PAGE, after, search: search ?? "" });
}
