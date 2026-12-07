import { z } from "zod";
import { listParamsSchema, slug } from "@/lib/api/list-params";
import { RECIPE_MAIN_CATEGORIES } from "./recipe-list-constants";

// The query string of `/api/recipes`; parse it with `parseListParams`.
export const recipeListParamsSchema = listParamsSchema
  .extend({
    // A recipe category, by its slug. A child category also says which
    // top-level category it belongs to (`main`).
    category: slug.optional(),
    main: z.enum(RECIPE_MAIN_CATEGORIES).optional(),
    // The recipes of a guest chef, by the chef's slug.
    chef: slug.optional(),
  })
  // A list is the recipes of one category or one chef, not both, and `main`
  // only makes sense with a category.
  .refine((params) => !(params.category && params.chef))
  .refine((params) => !params.main || params.category);

export type RecipeListParams = z.output<typeof recipeListParamsSchema>;
