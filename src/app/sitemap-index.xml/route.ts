import { SITEMAP_PATHS, buildSitemapIndex } from "@/lib/utils/seo/sitemaps";

// Next.js has no metadata file for a sitemap index, so this Route Handler
// serves one. The list is fixed, so it is rendered once at build time.
export const dynamic = "force-static";

export function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";

  return new Response(buildSitemapIndex(baseUrl, SITEMAP_PATHS), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
