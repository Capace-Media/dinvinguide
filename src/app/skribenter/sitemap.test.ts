import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const getPostSitemap = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/sitemaps/get-sitemaps", () => ({ getPostSitemap }));

import sitemap from "./sitemap";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://dinvinguide.se");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

describe("skribenter sitemap", () => {
  it("lists each article under its author, without a trailing slash", async () => {
    getPostSitemap.mockResolvedValue([
      {
        slug: "chablisskolan-petit-chablis",
        author: { node: { slug: "anders" } },
        modifiedGmt: "2021-04-06T05:17:55",
      },
    ]);

    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls).toContain(
      "https://dinvinguide.se/skribenter/anders/chablisskolan-petit-chablis",
    );
  });

  it("leaves out an article that has no author or no slug", async () => {
    getPostSitemap.mockResolvedValue([
      { slug: "no-author", author: null, modifiedGmt: null },
      { slug: "no-author-slug", author: { node: {} }, modifiedGmt: null },
      { slug: null, author: { node: { slug: "anders" } }, modifiedGmt: null },
    ]);

    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls.filter((url) => /undefined|null/.test(url))).toEqual([]);
    expect(urls.some((url) => url.includes("no-author"))).toBe(false);
  });
});
