import { describe, expect, it } from "vitest";
import { parseWordListParams } from "./word-list-params";

describe("parseWordListParams", () => {
  it("accepts a letter of the glossary, also the Swedish ones", () => {
    expect(parseWordListParams({ letter: "a" })).toEqual({ letter: "a" });
    expect(parseWordListParams({ letter: "o-2" })).toEqual({ letter: "o-2" });
  });

  it("accepts a cursor", () => {
    expect(parseWordListParams({ letter: "b", after: "c1" })).toEqual({
      letter: "b",
      after: "c1",
    });
  });

  // The route is public: the client cannot point it at another term.
  it.each([
    ["no letter", {}],
    ["an unknown letter", { letter: "ö" }],
    ["an upper case letter", { letter: "A" }],
    ["a term slug", { letter: "rott-vin" }],
    ["an empty cursor", { letter: "a", after: "" }],
    ["a too long cursor", { letter: "a", after: "x".repeat(201) }],
  ])("rejects %s", (_, params) => {
    expect(parseWordListParams(params)).toBeNull();
  });

  it("ignores a page size sent by the client", () => {
    expect(parseWordListParams({ letter: "a", first: "5000" })).toEqual({
      letter: "a",
    });
  });
});
