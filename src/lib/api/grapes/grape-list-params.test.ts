import { describe, expect, it } from "vitest";
import { parseListParams } from "@/lib/api/list-params";
import { grapeListParamsSchema } from "./grape-list-params";

const parse = (params: Record<string, string>) =>
  parseListParams(grapeListParamsSchema, params);

describe("grapeListParamsSchema", () => {
  it("accepts no params: all grapes, first page", () => {
    expect(parse({})).toEqual({});
  });

  it("accepts the listed grape types and a cursor", () => {
    expect(parse({ type: "bla-druvsorter", after: "cursor-a" })).toEqual({
      type: "bla-druvsorter",
      after: "cursor-a",
    });
    expect(parse({ type: "grona-druvsorter" })?.type).toBe("grona-druvsorter");
  });

  // The route is public: the client must not be able to ask WordPress for any
  // other grape type, or for a page size.
  it("rejects a grape type that is not listed", () => {
    expect(parse({ type: "roda-druvsorter" })).toBeNull();
    expect(parse({ type: "" })).toBeNull();
  });

  it("rejects an empty or oversized cursor", () => {
    expect(parse({ after: "" })).toBeNull();
    expect(parse({ after: "x".repeat(201) })).toBeNull();
  });

  it("ignores a page size sent by the client", () => {
    expect(parse({ first: "5000" })).toEqual({});
  });

  it("trims a search and cuts it at 100 characters", () => {
    expect(parse({ search: "  merlot " })?.search).toBe("merlot");
    expect(parse({ search: "a".repeat(500) })?.search).toHaveLength(100);
  });

  it("turns an empty or blank search into no search", () => {
    expect(parse({ search: "" })?.search).toBeUndefined();
    expect(parse({ search: "   " })?.search).toBeUndefined();
  });
});
