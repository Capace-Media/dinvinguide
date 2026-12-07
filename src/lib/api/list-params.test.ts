import { z } from "zod";
import { describe, expect, it } from "vitest";
import {
  listParamsSchema,
  parseListParams,
  searchTerm,
  slug,
} from "./list-params";

describe("parseListParams with listParamsSchema", () => {
  const parse = (params: Record<string, string>) =>
    parseListParams(listParamsSchema, params);

  it("accepts no params and a cursor", () => {
    expect(parse({})).toEqual({});
    expect(parse({ after: "cursor-a" })).toEqual({ after: "cursor-a" });
  });

  it("rejects an empty or too long cursor", () => {
    expect(parse({ after: "" })).toBeNull();
    expect(parse({ after: "x".repeat(201) })).toBeNull();
  });

  it("drops a page size sent by the client", () => {
    expect(parse({ first: "5000" })).toEqual({});
  });

  it("trims and cuts the search, and treats a blank search as none", () => {
    expect(parse({ search: "  barolo " })?.search).toBe("barolo");
    expect(parse({ search: "a".repeat(500) })?.search).toHaveLength(100);
    expect(parse({ search: "   " })?.search).toBeUndefined();
  });
});

describe("slug", () => {
  it.each(["drycker", "vinlandet-italien-2"])("accepts %s", (value) => {
    expect(slug.safeParse(value).success).toBe(true);
  });

  // The routes are public: never a path, an encoded value or a WordPress id.
  it.each([
    "",
    "/receptkategorier/maltider",
    "../admin",
    "Frukost%2F",
    "cG9zdDo0NzcyMQ==",
    "a".repeat(101),
  ])("rejects %j", (value) => {
    expect(slug.safeParse(value).success).toBe(false);
  });
});

describe("parseListParams", () => {
  it("returns null when a schema of a resource does not match", () => {
    const schema = z.object({ letter: z.enum(["a", "b"]), search: searchTerm });
    expect(parseListParams(schema, { letter: "a" })).toEqual({ letter: "a" });
    expect(parseListParams(schema, { letter: "c" })).toBeNull();
  });
});
