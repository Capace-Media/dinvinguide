import { describe, expect, it } from "vitest";
import { parseGrapeListParams } from "./grape-list-params";

describe("parseGrapeListParams", () => {
  it("accepts no params: all grapes, first page", () => {
    expect(parseGrapeListParams({})).toEqual({});
  });

  it("accepts the listed grape types and a cursor", () => {
    expect(
      parseGrapeListParams({ type: "bla-druvsorter", after: "cursor-a" }),
    ).toEqual({ type: "bla-druvsorter", after: "cursor-a" });
    expect(parseGrapeListParams({ type: "grona-druvsorter" })?.type).toBe(
      "grona-druvsorter",
    );
  });

  // The route is public: the client must not be able to ask WordPress for any
  // other grape type, or for a page size.
  it("rejects a grape type that is not listed", () => {
    expect(parseGrapeListParams({ type: "roda-druvsorter" })).toBeNull();
    expect(parseGrapeListParams({ type: "" })).toBeNull();
  });

  it("rejects an empty or oversized cursor", () => {
    expect(parseGrapeListParams({ after: "" })).toBeNull();
    expect(parseGrapeListParams({ after: "x".repeat(201) })).toBeNull();
  });

  it("ignores a page size sent by the client", () => {
    expect(parseGrapeListParams({ first: "5000" })).toEqual({});
  });

  it("trims a search and cuts it at 100 characters", () => {
    expect(parseGrapeListParams({ search: "  merlot " })?.search).toBe(
      "merlot",
    );
    expect(
      parseGrapeListParams({ search: "a".repeat(500) })?.search,
    ).toHaveLength(100);
  });

  it("turns an empty or blank search into no search", () => {
    expect(parseGrapeListParams({ search: "" })?.search).toBeUndefined();
    expect(parseGrapeListParams({ search: "   " })?.search).toBeUndefined();
  });
});
