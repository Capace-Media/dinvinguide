import { describe, expect, it } from "vitest";
import { parseDrinkListParams } from "./drink-list-params";

describe("parseDrinkListParams", () => {
  it("accepts no params and a cursor", () => {
    expect(parseDrinkListParams({})).toEqual({});
    expect(parseDrinkListParams({ after: "cursor-a" })).toEqual({
      after: "cursor-a",
    });
  });

  it("rejects an empty or too long cursor", () => {
    expect(parseDrinkListParams({ after: "" })).toBeNull();
    expect(parseDrinkListParams({ after: "x".repeat(201) })).toBeNull();
  });

  it("ignores a page size sent by the client", () => {
    expect(parseDrinkListParams({ first: "5000" })).toEqual({});
  });

  it("trims and cuts the search, and treats a blank search as none", () => {
    expect(parseDrinkListParams({ search: "  barolo " })?.search).toBe(
      "barolo",
    );
    expect(
      parseDrinkListParams({ search: "a".repeat(500) })?.search,
    ).toHaveLength(100);
    expect(parseDrinkListParams({ search: "   " })?.search).toBeUndefined();
  });
});
