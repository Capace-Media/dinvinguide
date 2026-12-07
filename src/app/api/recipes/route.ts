import { getRecipeList } from "@/lib/api/recipes/get-recipe-list";
import type { RecipesPage } from "@/lib/api/recipes/get-recipe-list";
import { recipeListParamsSchema } from "@/lib/api/recipes/recipe-list-params";
import { parseListParams } from "@/lib/api/list-params";

export type RecipesResponse = { recipes: RecipesPage };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const params = parseListParams(
    recipeListParamsSchema,
    Object.fromEntries(searchParams),
  );
  if (!params) {
    return Response.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const recipes = await getRecipeList(params);
  if (!recipes) {
    return Response.json({ error: "Failed to fetch" }, { status: 502 });
  }

  return Response.json({ recipes } satisfies RecipesResponse);
}
