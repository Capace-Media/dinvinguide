import { describe, expect, it } from "vitest";
import { parseRecipeListParams } from "./recipe-list-params";

describe("parseRecipeListParams", () => {
  it("accepts no params, a category, a child category and a chef", () => {
    expect(parseRecipeListParams({})).toEqual({});
    expect(parseRecipeListParams({ category: "drycker" })).toEqual({
      category: "drycker",
    });
    expect(
      parseRecipeListParams({ category: "frukost", main: "maltider" }),
    ).toEqual({ category: "frukost", main: "maltider" });
    expect(parseRecipeListParams({ chef: "magnus-reuterdahl" })).toEqual({
      chef: "magnus-reuterdahl",
    });
  });

  it("accepts a cursor", () => {
    expect(parseRecipeListParams({ after: "cursor-a" })).toEqual({
      after: "cursor-a",
    });
  });

  it.each([
    ["a path", { category: "/receptkategorier/maltider/frukost" }],
    ["a path out of the site", { chef: "../admin" }],
    ["an upper case or encoded value", { category: "Frukost%2F" }],
    ["an empty slug", { category: "" }],
    ["a too long slug", { chef: "a".repeat(101) }],
  ])("rejects %s as a slug", (_, params) => {
    expect(parseRecipeListParams(params)).toBeNull();
  });

  it("rejects a top-level category that is not listed", () => {
    expect(
      parseRecipeListParams({ category: "frukost", main: "drycker" }),
    ).toBeNull();
  });

  it("rejects a category together with a chef", () => {
    expect(
      parseRecipeListParams({ category: "frukost", chef: "magnus" }),
    ).toBeNull();
  });

  it("rejects a top-level category without a category", () => {
    expect(parseRecipeListParams({ main: "maltider" })).toBeNull();
  });

  it("rejects an empty or too long cursor", () => {
    expect(parseRecipeListParams({ after: "" })).toBeNull();
    expect(parseRecipeListParams({ after: "x".repeat(201) })).toBeNull();
  });

  it("ignores a page size sent by the client", () => {
    expect(parseRecipeListParams({ first: "5000" })).toEqual({});
  });

  it("trims and cuts the search, and treats a blank search as none", () => {
    expect(parseRecipeListParams({ search: "  pasta " })?.search).toBe("pasta");
    expect(
      parseRecipeListParams({ search: "a".repeat(500) })?.search,
    ).toHaveLength(100);
    expect(parseRecipeListParams({ search: "   " })?.search).toBeUndefined();
  });
});
