import { SITEMAP_PATHS } from "@/lib/utils/seo/sitemaps";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL;
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/private/", "/sok"],
    },
    sitemap: ["/sitemap-index.xml", ...SITEMAP_PATHS].map(
      (path) => `${baseUrl}${path}`,
    ),
  };
}
