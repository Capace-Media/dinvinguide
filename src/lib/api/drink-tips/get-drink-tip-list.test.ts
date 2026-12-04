import { beforeEach, describe, expect, it, vi } from "vitest";

const getDrinkTips = vi.hoisted(() => vi.fn());
vi.mock("./get-drink-tips", () => ({ getDrinkTips }));

import { getDrinkTipList } from "./get-drink-tip-list";

describe("getDrinkTipList", () => {
  beforeEach(() => getDrinkTips.mockReset());

  it("asks for a page of 16 with the cursor and search", async () => {
    const page = { edges: [] };
    getDrinkTips.mockResolvedValue(page);

    expect(await getDrinkTipList({ after: "c1", search: "barolo" })).toBe(page);
    expect(getDrinkTips).toHaveBeenCalledWith({
      first: 16,
      after: "c1",
      search: "barolo",
    });
  });

  it("sends an empty search when there is none", async () => {
    getDrinkTips.mockResolvedValue({ edges: [] });

    await getDrinkTipList();

    expect(getDrinkTips).toHaveBeenCalledWith({
      first: 16,
      after: undefined,
      search: "",
    });
  });
});
