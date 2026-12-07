import { beforeEach, describe, expect, it, vi } from "vitest";

const wpQuery = vi.hoisted(() => vi.fn());
vi.mock("@/lib/wp/client", () => ({ wpQuery }));

import {
  getDrinkSitemap,
  getDrinkTipSitemap,
  getPostSitemap,
  getRecipeSitemap,
  getSupplierSitemap,
  getWordSitemap,
} from "./get-sitemaps";

function page(nodes: readonly { slug: string }[], endCursor: string | null) {
  return {
    pageInfo: { hasNextPage: endCursor !== null, endCursor },
    nodes,
  };
}

describe("sitemap pagers", () => {
  beforeEach(() => wpQuery.mockReset());

  it.each([
    ["posts", getPostSitemap, "posts"],
    ["drinks", getDrinkSitemap, "drinks"],
    ["recipes", getRecipeSitemap, "recipes"],
    ["suppliers", getSupplierSitemap, "suppliers"],
    ["drink tips", getDrinkTipSitemap, "drinktips"],
    ["words", getWordSitemap, "glossaries"],
  ] as const)(
    "pages through every %s until WordPress has no next page",
    async (_name, getSitemap, field) => {
      wpQuery
        .mockResolvedValueOnce({ [field]: page([{ slug: "a" }], "c1") })
        .mockResolvedValueOnce({ [field]: page([{ slug: "b" }], "c2") })
        .mockResolvedValueOnce({ [field]: page([{ slug: "c" }], null) });

      const nodes = await getSitemap();

      expect(nodes.map((node) => node.slug)).toEqual(["a", "b", "c"]);
      expect(wpQuery.mock.calls.map((call) => call[1].after)).toEqual([
        null,
        "c1",
        "c2",
      ]);
    },
  );

  it("keeps the pages it has when WordPress fails midway", async () => {
    wpQuery
      .mockResolvedValueOnce({ posts: page([{ slug: "a" }], "c1") })
      .mockResolvedValueOnce(null);

    const nodes = await getPostSitemap();

    expect(nodes.map((node) => node.slug)).toEqual(["a"]);
  });
});
