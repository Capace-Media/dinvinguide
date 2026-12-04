import { z } from "zod";
import type { RouteSearchParams } from "@/lib/utils/pagination-search-params";
import { RECIPE_MAIN_CATEGORIES } from "./recipe-list-constants";

const MAX_SEARCH_LENGTH = 100;

// A WordPress slug: lower case letters, digits and hyphens. Not a path and not
// a WordPress id.
const slug = z.string().regex(/^[a-z0-9-]{1,100}$/);

const recipeListParamsSchema = z
  .object({
    // A recipe category, by its slug. A child category also says which
    // top-level category it belongs to (`main`).
    category: slug.optional(),
    main: z.enum(RECIPE_MAIN_CATEGORIES).optional(),
    // The recipes of a guest chef, by the chef's slug.
    chef: slug.optional(),
    after: z.string().min(1).max(200).optional(),
    // An empty search becomes `undefined`, the same as no search.
    search: z
      .string()
      .transform(
        (value) => value.trim().slice(0, MAX_SEARCH_LENGTH) || undefined,
      )
      .optional(),
  })
  // A list is the recipes of one category or one chef, not both, and `main`
  // only makes sense with a category.
  .refine((params) => !(params.category && params.chef))
  .refine((params) => !params.main || params.category);

export type RecipeListParams = z.output<typeof recipeListParamsSchema>;

// Turns the query string of `/api/recipes` into validated params, or `null`
// when they are not valid (the route answers 400). The route is public, so the
// client can neither send a path or a WordPress id nor choose the page size.
export function parseRecipeListParams(
  searchParams: RouteSearchParams,
): RecipeListParams | null {
  const result = recipeListParamsSchema.safeParse(searchParams);
  return result.success ? result.data : null;
}
