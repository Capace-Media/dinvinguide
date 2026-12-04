// Kept apart from `recipe-list-params.ts` on purpose: that file imports zod,
// and the client list imports these values. Importing them from the params
// file would put zod in a client bundle.

export const RECIPES_PER_PAGE = 16;

// The top-level recipe categories that have child categories, by their
// WordPress slug. The client sends one of these, never a free path.
export const RECIPE_MAIN_CATEGORIES = ["maltider", "ingrediens"] as const;
export type RecipeMainCategory = (typeof RECIPE_MAIN_CATEGORIES)[number];
