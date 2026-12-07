import { getPostSitemap } from "@/lib/api/sitemaps/get-sitemaps";
import { gmtToLastModified } from "@/lib/utils/seo/sitemaps";
import type { MetadataRoute } from "next";

const AUTHOR_SLUGS: readonly string[] = [
  "fredrikschelin",
  "anders",
  "sofiaander",
  "magnus",
  "jesper",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL;

  const articles = await getPostSitemap();

  const articlesURL = articles.map((post) => ({
    url: `${baseUrl}/skribenter/${post.author?.node?.slug}/${post.slug}`,
    lastModified: gmtToLastModified(post.modifiedGmt),
  }));

  return [
    ...AUTHOR_SLUGS.map((slug) => ({ url: `${baseUrl}/skribenter/${slug}` })),
    ...articlesURL,
  ];
}
