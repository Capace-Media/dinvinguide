import { describe, expect, it } from "vitest";
import { parseDrinkTipListParams } from "./drink-tip-list-params";

describe("parseDrinkTipListParams", () => {
  it("accepts no params and a cursor", () => {
    expect(parseDrinkTipListParams({})).toEqual({});
    expect(parseDrinkTipListParams({ after: "cursor-a" })).toEqual({
      after: "cursor-a",
    });
  });

  it("rejects an empty or too long cursor", () => {
    expect(parseDrinkTipListParams({ after: "" })).toBeNull();
    expect(parseDrinkTipListParams({ after: "x".repeat(201) })).toBeNull();
  });

  it("ignores a page size sent by the client", () => {
    expect(parseDrinkTipListParams({ first: "5000" })).toEqual({});
  });

  it("trims and cuts the search, and treats a blank search as none", () => {
    expect(parseDrinkTipListParams({ search: "  barolo " })?.search).toBe(
      "barolo",
    );
    expect(
      parseDrinkTipListParams({ search: "a".repeat(500) })?.search,
    ).toHaveLength(100);
    expect(parseDrinkTipListParams({ search: "   " })?.search).toBeUndefined();
  });
});
