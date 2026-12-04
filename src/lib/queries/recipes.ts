import type { RecipesPage } from "@/lib/api/recipes/get-recipe-list";
import {
  RECIPES_PER_PAGE,
  type RecipeMainCategory,
} from "@/lib/api/recipes/recipe-list-constants";
import { connectionQueryOptions } from "@/lib/queries/connection-query";

// `fetchPage` is for the server prefetch, which reads WordPress directly.
export function recipesQueryOptions(
  filters: {
    category?: string;
    main?: RecipeMainCategory;
    chef?: string;
    search?: string;
  } = {},
  fetchPage?: (request: { after?: string }) => Promise<RecipesPage>,
) {
  return connectionQueryOptions<RecipesPage>({
    name: "recipes",
    endpoint: "/api/recipes",
    responseKey: "recipes",
    pageSize: RECIPES_PER_PAGE,
    filters,
    fetchPage,
  });
}
