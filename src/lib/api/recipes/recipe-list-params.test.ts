import { describe, expect, it } from "vitest";
import { parseListParams } from "@/lib/api/list-params";
import { recipeListParamsSchema } from "./recipe-list-params";

const parse = (params: Record<string, string>) =>
  parseListParams(recipeListParamsSchema, params);

describe("recipeListParamsSchema", () => {
  it("accepts no params, a category, a child category and a chef", () => {
    expect(parse({})).toEqual({});
    expect(parse({ category: "drycker" })).toEqual({
      category: "drycker",
    });
    expect(parse({ category: "frukost", main: "maltider" })).toEqual({
      category: "frukost",
      main: "maltider",
    });
    expect(parse({ chef: "magnus-reuterdahl" })).toEqual({
      chef: "magnus-reuterdahl",
    });
  });

  it("accepts a cursor", () => {
    expect(parse({ after: "cursor-a" })).toEqual({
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
    expect(parse(params)).toBeNull();
  });

  it("rejects a top-level category that is not listed", () => {
    expect(parse({ category: "frukost", main: "drycker" })).toBeNull();
  });

  it("rejects a category together with a chef", () => {
    expect(parse({ category: "frukost", chef: "magnus" })).toBeNull();
  });

  it("rejects a top-level category without a category", () => {
    expect(parse({ main: "maltider" })).toBeNull();
  });

  it("rejects an empty or too long cursor", () => {
    expect(parse({ after: "" })).toBeNull();
    expect(parse({ after: "x".repeat(201) })).toBeNull();
  });

  it("ignores a page size sent by the client", () => {
    expect(parse({ first: "5000" })).toEqual({});
  });

  it("trims and cuts the search, and treats a blank search as none", () => {
    expect(parse({ search: "  pasta " })?.search).toBe("pasta");
    expect(parse({ search: "a".repeat(500) })?.search).toHaveLength(100);
    expect(parse({ search: "   " })?.search).toBeUndefined();
  });
});
