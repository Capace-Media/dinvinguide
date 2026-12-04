import "server-only";
import { DRINKS_PER_PAGE } from "./drink-list-constants";
import type { DrinkListParams } from "./drink-list-params";
import { getDrinks } from "./get-drinks";

export type DrinksPage = NonNullable<Awaited<ReturnType<typeof getDrinks>>>;

// One page of the drinks the editors have tested, `null` when WordPress fails.
export function getDrinkList({ after, search }: DrinkListParams = {}) {
  return getDrinks({ first: DRINKS_PER_PAGE, after, search: search ?? "" });
}
