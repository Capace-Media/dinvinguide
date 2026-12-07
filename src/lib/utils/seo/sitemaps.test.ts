import { globSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SITEMAP_PATHS, buildSitemapIndex } from "./sitemaps";

// The path a `sitemap.ts` is served at: route groups like `(guide)` are not
// part of the URL.
function servedPath(file: string) {
  const segments = file
    .split("/")
    .slice(0, -1)
    .filter((segment) => !/^\(.+\)$/.test(segment));
  return `/${[...segments, "sitemap.xml"].join("/")}`;
}

describe("SITEMAP_PATHS", () => {
  it("lists every sitemap.ts in src/app, and only those", () => {
    const files = globSync("**/sitemap.ts", { cwd: "src/app" });

    expect([...SITEMAP_PATHS].sort()).toEqual(files.map(servedPath).sort());
  });
});

describe("buildSitemapIndex", () => {
  it("lists each sitemap by its absolute URL", () => {
    const xml = buildSitemapIndex("https://dinvinguide.se", [
      "/sitemap.xml",
      "/recept/sitemap.xml",
    ]);

    expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>/);
    expect(xml).toContain(
      '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    );
    expect([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])).toEqual([
      "https://dinvinguide.se/sitemap.xml",
      "https://dinvinguide.se/recept/sitemap.xml",
    ]);
  });

  it("escapes characters that are not allowed in XML", () => {
    const xml = buildSitemapIndex("https://dinvinguide.se", ["/a?b=1&c=2"]);

    expect(xml).toContain("<loc>https://dinvinguide.se/a?b=1&amp;c=2</loc>");
  });
});
