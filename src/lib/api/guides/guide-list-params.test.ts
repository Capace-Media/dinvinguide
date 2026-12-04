import { describe, expect, it } from "vitest";
import { parseGuideListParams } from "./guide-list-params";

describe("parseGuideListParams", () => {
  it("accepts the known guides", () => {
    expect(parseGuideListParams({ guide: "atlas" })?.guide).toBe("atlas");
    expect(parseGuideListParams({ guide: "school" })?.guide).toBe("school");
  });

  // The route is public: the client must not be able to point it at an
  // arbitrary WordPress parent page.
  it("rejects an unknown guide or a raw parent id", () => {
    expect(parseGuideListParams({ guide: "cG9zdDo0NzcyMQ==" })).toBeNull();
    expect(parseGuideListParams({})).toBeNull();
  });

  it("turns an empty or blank search into no search", () => {
    // WordPress drops the parent filter for `search: ""`.
    expect(
      parseGuideListParams({ guide: "atlas", search: "" })?.search,
    ).toBeUndefined();
    expect(
      parseGuideListParams({ guide: "atlas", search: "   " })?.search,
    ).toBeUndefined();
  });

  it("trims a search and cuts it at 100 characters", () => {
    expect(
      parseGuideListParams({ guide: "atlas", search: "  alsace " })?.search,
    ).toBe("alsace");
    expect(
      parseGuideListParams({ guide: "atlas", search: "a".repeat(500) })?.search,
    ).toHaveLength(100);
  });

  it("rejects an empty or oversized cursor", () => {
    expect(parseGuideListParams({ guide: "atlas", after: "" })).toBeNull();
    expect(
      parseGuideListParams({ guide: "atlas", after: "x".repeat(201) }),
    ).toBeNull();
    expect(parseGuideListParams({ guide: "atlas", after: "abc" })?.after).toBe(
      "abc",
    );
  });

  describe("parent", () => {
    it("accepts the slug of a wine atlas page", () => {
      expect(
        parseGuideListParams({ guide: "atlas", parent: "vinlandet-italien" })
          ?.parent,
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
        expect(parseGuideListParams({ guide: "atlas", parent })).toBeNull();
      }
    });

    it("only applies to the wine atlas, and without a search", () => {
      expect(
        parseGuideListParams({ guide: "school", parent: "alsace-skolan" }),
      ).toBeNull();
      expect(
        parseGuideListParams({ guide: "atlas", parent: "x", search: "a" }),
      ).toBeNull();
    });
  });

  it("ignores page sizes sent by the client", () => {
    expect(
      parseGuideListParams({ guide: "atlas", first: "5000" }),
    ).not.toHaveProperty("first");
  });
});
