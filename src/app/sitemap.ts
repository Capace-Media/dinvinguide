import type { MetadataRoute } from "next";

// Section start pages. Their pages within each section are in the section's
// own sitemap (see `SITEMAP_PATHS`). They have no reliable modified date, so
// `lastModified` is left out rather than set to the build time. No sitemap sets
// `priority` or `changeFrequency`: Google ignores both.
const SECTION_PATHS: readonly string[] = [
  "/",
  "/artiklar",
  "/druvguiden",
  "/dryckeslistan",
  "/dryckestips",
  "/dryckesutforskaren",
  "/guide",
  "/importorer",
  "/ordlistan",
  "/recept",
  "/skribenter",
  "/vin-tv",
  "/vinatlas",
  "/vinskolan",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL;

  return SECTION_PATHS.map((path) => ({
    url: `${baseUrl}${path}`,
  }));
}
