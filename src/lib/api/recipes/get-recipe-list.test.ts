import { beforeEach, describe, expect, it, vi } from "vitest";

const getRecipes = vi.hoisted(() => vi.fn());
const getRecipesByCategory = vi.hoisted(() => vi.fn());
const getChefRecipes = vi.hoisted(() => vi.fn());
vi.mock("./get-recipes", () => ({
  getRecipes,
  getRecipesByCategory,
  getChefRecipes,
}));

import { getRecipeList, recipeCategoryUri } from "./get-recipe-list";

describe("recipeCategoryUri", () => {
  it("builds the WordPress URI of a category", () => {
    expect(recipeCategoryUri("drycker")).toBe("/receptkategorier/drycker");
    expect(recipeCategoryUri("frukost", "maltider")).toBe(
      "/receptkategorier/maltider/frukost",
    );
  });
});

describe("getRecipeList", () => {
  beforeEach(() => {
    getRecipes.mockReset();
    getRecipesByCategory.mockReset();
    getChefRecipes.mockReset();
  });

  it("returns a page of 16 of all recipes", async () => {
    const page = { edges: [] };
    getRecipes.mockResolvedValue(page);

    expect(await getRecipeList({ after: "c1" })).toBe(page);
    expect(getRecipes).toHaveBeenCalledWith({
      first: 16,
      after: "c1",
      search: "",
    });
  });

  it("reads a child category by its URI", async () => {
    const page = { edges: [] };
    getRecipesByCategory.mockResolvedValue(page);

    expect(
      await getRecipeList({
        category: "frukost",
        main: "maltider",
        search: "ägg",
      }),
    ).toBe(page);
    expect(getRecipesByCategory).toHaveBeenCalledWith(
      "/receptkategorier/maltider/frukost",
      { first: 16, after: undefined, search: "ägg" },
    );
    expect(getRecipes).not.toHaveBeenCalled();
  });

  it("returns the recipes of a chef, and null for an unknown chef", async () => {
    const recipes = { edges: [] };
    getChefRecipes.mockResolvedValueOnce({ name: "Magnus", recipes });

    expect(await getRecipeList({ chef: "magnus" })).toBe(recipes);
    expect(getChefRecipes).toHaveBeenCalledWith("magnus", {
      first: 16,
      after: undefined,
      search: "",
    });

    getChefRecipes.mockResolvedValueOnce(null);
    expect(await getRecipeList({ chef: "okand" })).toBeNull();
  });
});
