import { beforeEach, describe, expect, it, vi } from "vitest";

const wpQuery = vi.hoisted(() => vi.fn());
vi.mock("@/lib/wp/client", () => ({ wpQuery }));

import { getWordList } from "./get-word-list";

describe("getWordList", () => {
  beforeEach(() => wpQuery.mockReset());

  it("asks for the words of the letter, a whole letter per page", async () => {
    const glossaries = { edges: [], pageInfo: { hasNextPage: false } };
    wpQuery.mockResolvedValue({ letter: { glossaries } });

    expect(await getWordList({ letter: "a-2", after: "c1" })).toBe(glossaries);
    expect(wpQuery.mock.calls[0][1]).toEqual({
      id: "a-2",
      first: 100,
      after: "c1",
    });
  });

  it("gives no words for a letter WordPress has no term for", async () => {
    wpQuery.mockResolvedValue({ letter: null });

    const page = await getWordList({ letter: "w" });
    expect(page?.edges).toEqual([]);
    expect(page?.pageInfo.total).toBe(0);
  });

  it("returns null when WordPress fails", async () => {
    wpQuery.mockResolvedValue(null);

    expect(await getWordList({ letter: "a" })).toBeNull();
  });
});
