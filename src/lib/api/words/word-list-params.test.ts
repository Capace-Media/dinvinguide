import { describe, expect, it } from "vitest";
import { parseListParams } from "@/lib/api/list-params";
import { wordListParamsSchema } from "./word-list-params";

const parse = (params: Record<string, string>) =>
  parseListParams(wordListParamsSchema, params);

describe("wordListParamsSchema", () => {
  it("accepts a letter of the glossary, also the Swedish ones", () => {
    expect(parse({ letter: "a" })).toEqual({ letter: "a" });
    expect(parse({ letter: "o-2" })).toEqual({ letter: "o-2" });
  });

  it("accepts a cursor", () => {
    expect(parse({ letter: "b", after: "c1" })).toEqual({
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
    expect(parse(params)).toBeNull();
  });

  it("ignores a page size sent by the client", () => {
    expect(parse({ letter: "a", first: "5000" })).toEqual({
      letter: "a",
    });
  });
});
