import "server-only";
import {
  getChefRecipes,
  getRecipes,
  getRecipesByCategory,
} from "./get-recipes";
import {
  RECIPES_PER_PAGE,
  type RecipeMainCategory,
} from "./recipe-list-constants";

type RecipeListRequest = {
  category?: string;
  main?: RecipeMainCategory;
  chef?: string;
  after?: string;
  search?: string;
};

// The WordPress URI of a category, e.g. `/receptkategorier/maltider/frukost`.
export function recipeCategoryUri(category: string, main?: RecipeMainCategory) {
  return main
    ? `/receptkategorier/${main}/${category}`
    : `/receptkategorier/${category}`;
}

// One page of recipes: all of them, those of a category, or those of a chef.
// `null` when WordPress cannot answer or the category or chef is unknown.
export async function getRecipeList({
  category,
  main,
  chef,
  after,
  search,
}: RecipeListRequest) {
  const variables = { first: RECIPES_PER_PAGE, after, search: search ?? "" };

  if (chef) {
    return (await getChefRecipes(chef, variables))?.recipes ?? null;
  }
  if (category) {
    return getRecipesByCategory(recipeCategoryUri(category, main), variables);
  }
  return getRecipes(variables);
}

export type RecipesPage = NonNullable<
  Awaited<ReturnType<typeof getRecipeList>>
>;
