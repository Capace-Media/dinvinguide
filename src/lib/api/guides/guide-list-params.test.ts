import { describe, expect, it } from "vitest";
import { parseListParams } from "@/lib/api/list-params";
import { guideListParamsSchema } from "./guide-list-params";

const parse = (params: Record<string, string>) =>
  parseListParams(guideListParamsSchema, params);

describe("guideListParamsSchema", () => {
  it("accepts the known guides", () => {
    expect(parse({ guide: "atlas" })?.guide).toBe("atlas");
    expect(parse({ guide: "school" })?.guide).toBe("school");
  });

  // The route is public: the client must not be able to point it at an
  // arbitrary WordPress parent page.
  it("rejects an unknown guide or a raw parent id", () => {
    expect(parse({ guide: "cG9zdDo0NzcyMQ==" })).toBeNull();
    expect(parse({})).toBeNull();
  });

  it("turns an empty or blank search into no search", () => {
    // WordPress drops the parent filter for `search: ""`.
    expect(parse({ guide: "atlas", search: "" })?.search).toBeUndefined();
    expect(parse({ guide: "atlas", search: "   " })?.search).toBeUndefined();
  });

  it("trims a search and cuts it at 100 characters", () => {
    expect(parse({ guide: "atlas", search: "  alsace " })?.search).toBe(
      "alsace",
    );
    expect(
      parse({ guide: "atlas", search: "a".repeat(500) })?.search,
    ).toHaveLength(100);
  });

  it("rejects an empty or oversized cursor", () => {
    expect(parse({ guide: "atlas", after: "" })).toBeNull();
    expect(parse({ guide: "atlas", after: "x".repeat(201) })).toBeNull();
    expect(parse({ guide: "atlas", after: "abc" })?.after).toBe("abc");
  });

  describe("parent", () => {
    it("accepts the slug of a wine atlas page", () => {
      expect(
        parse({ guide: "atlas", parent: "vinlandet-italien" })?.parent,
      ).toBe("vinlandet-italien");
    });

    // The route is public: only a slug is accepted, never a path or an id.
    it("rejects anything that is not a plain slug", () => {
      for (const parent of [
        "",
        "../vinatlas",
        "a/b",
        "A B",
        "cG9zdDo0NzcyMQ==",
        "a".repeat(101),
      ]) {
        expect(parse({ guide: "atlas", parent })).toBeNull();
      }
    });

    it("only applies to the wine atlas, and without a search", () => {
      expect(parse({ guide: "school", parent: "alsace-skolan" })).toBeNull();
      expect(parse({ guide: "atlas", parent: "x", search: "a" })).toBeNull();
    });
  });

  it("ignores page sizes sent by the client", () => {
    expect(parse({ guide: "atlas", first: "5000" })).not.toHaveProperty(
      "first",
    );
  });
});
