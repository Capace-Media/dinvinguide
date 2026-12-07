import { describe, expect, it } from "vitest";
import { parseSupplierListParams } from "./supplier-list-params";

describe("parseSupplierListParams", () => {
  it("accepts no params and a cursor", () => {
    expect(parseSupplierListParams({})).toEqual({});
    expect(parseSupplierListParams({ after: "cursor-a" })).toEqual({
      after: "cursor-a",
    });
  });

  it("rejects an empty or too long cursor", () => {
    expect(parseSupplierListParams({ after: "" })).toBeNull();
    expect(parseSupplierListParams({ after: "x".repeat(201) })).toBeNull();
  });

  it("ignores a page size sent by the client", () => {
    expect(parseSupplierListParams({ first: "5000" })).toEqual({});
  });

  it("trims and cuts the search, and treats a blank search as none", () => {
    expect(parseSupplierListParams({ search: "  vinunic " })?.search).toBe(
      "vinunic",
    );
    expect(
      parseSupplierListParams({ search: "a".repeat(500) })?.search,
    ).toHaveLength(100);
    expect(parseSupplierListParams({ search: "   " })?.search).toBeUndefined();
  });
});
