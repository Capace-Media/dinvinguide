// Every `sitemap.ts` in `src/app`, as the path it is served at. `robots.ts`
// and `/sitemap-index.xml` list these, so add a new sitemap here too (a test
// checks the list against the files).
export const SITEMAP_PATHS: readonly string[] = [
  "/sitemap.xml",
  "/drycker/sitemap.xml",
  "/dryckestips/sitemap.xml",
  "/druvor/sitemap.xml",
  "/importorer/sitemap.xml",
  "/ordlistan/sitemap.xml",
  "/recept/sitemap.xml",
  "/skribenter/sitemap.xml",
  "/topplistor/sitemap.xml",
  "/vin-tv/sitemap.xml",
  "/vinatlas/sitemap.xml",
  "/vinskolan/sitemap.xml",
];

export function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

// A sitemap index (https://www.sitemaps.org/protocol.html#index) that lists
// each sitemap by its absolute URL.
export function buildSitemapIndex(
  baseUrl: string,
  paths: readonly string[],
): string {
  const entries = paths
    .map(
      (path) =>
        `  <sitemap>\n    <loc>${escapeXml(baseUrl + path)}</loc>\n  </sitemap>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</sitemapindex>
`;
}

// A WordPress `modifiedGmt` (`2026-12-07T08:29:37`) as a sitemap <lastmod>.
// The value is UTC but carries no time zone, and Google rejects a time
// without one, so `Z` is added. A missing or invalid date is left out.
export function gmtToLastModified(
  gmt: string | null | undefined,
): string | undefined {
  if (!gmt || Number.isNaN(Date.parse(gmt))) return undefined;
  return /(Z|[+-]\d{2}:\d{2})$/.test(gmt) ? gmt : `${gmt}Z`;
}
