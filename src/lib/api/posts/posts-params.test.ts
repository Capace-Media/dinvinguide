import { describe, expect, it } from "vitest";
import { parseListParams } from "@/lib/api/list-params";
import { postsParamsSchema } from "./posts-params";

const parse = (params: Record<string, string>) =>
  parseListParams(postsParamsSchema, params);

describe("postsParamsSchema", () => {
  it("accepts a cursor, a search and a writer", () => {
    expect(
      parse({ after: "abc", search: " rioja ", authorName: "fredrikschelin" }),
    ).toEqual({ after: "abc", search: "rioja", authorName: "fredrikschelin" });
  });

  // The client cannot choose the page size, page backwards or filter by year.
  it("drops a page size, a backwards cursor and a year", () => {
    expect(parse({ first: "500", before: "def", year: "2015" })).toEqual({});
  });

  it.each(["", "Fredrik Schelin", "../admin", "a".repeat(101)])(
    "rejects the writer %j",
    (authorName) => {
      expect(parse({ authorName })).toBeNull();
    },
  );
});
