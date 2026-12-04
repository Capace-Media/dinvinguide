import { beforeEach, describe, expect, it, vi } from "vitest";

const getDrinks = vi.hoisted(() => vi.fn());
vi.mock("./get-drinks", () => ({ getDrinks }));

import { getDrinkList } from "./get-drink-list";

describe("getDrinkList", () => {
  beforeEach(() => getDrinks.mockReset());

  it("asks for a page of 16 with the cursor and search", async () => {
    const page = { edges: [] };
    getDrinks.mockResolvedValue(page);

    expect(await getDrinkList({ after: "c1", search: "barolo" })).toBe(page);
    expect(getDrinks).toHaveBeenCalledWith({
      first: 16,
      after: "c1",
      search: "barolo",
    });
  });

  it("sends an empty search when there is none", async () => {
    getDrinks.mockResolvedValue({ edges: [] });

    await getDrinkList();

    expect(getDrinks).toHaveBeenCalledWith({
      first: 16,
      after: undefined,
      search: "",
    });
  });
});
