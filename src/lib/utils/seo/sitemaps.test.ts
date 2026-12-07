import { globSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  SITEMAP_PATHS,
  buildSitemapIndex,
  gmtToLastModified,
} from "./sitemaps";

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

describe("gmtToLastModified", () => {
  // Google rejects a <lastmod> with a time but no time zone ("Ogiltigt
  // datum"), and WordPress sends `modifiedGmt` without one.
  it("marks a WordPress GMT date as UTC", () => {
    expect(gmtToLastModified("2026-12-07T08:29:37")).toBe(
      "2026-12-07T08:29:37Z",
    );
  });

  it("keeps a date that already has a time zone", () => {
    expect(gmtToLastModified("2026-12-07T08:29:37Z")).toBe(
      "2026-12-07T08:29:37Z",
    );
    expect(gmtToLastModified("2026-12-07T09:29:37+01:00")).toBe(
      "2026-12-07T09:29:37+01:00",
    );
  });

  it.each([null, undefined, "", "not a date"])(
    "leaves out a missing or invalid date (%s)",
    (value) => {
      expect(gmtToLastModified(value)).toBeUndefined();
    },
  );
});
