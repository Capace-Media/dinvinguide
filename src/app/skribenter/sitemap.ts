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

  // An article without an author or a slug has no `/skribenter` URL. Leave it
  // out, so the sitemap never lists `/skribenter/undefined/<slug>` (a 404).
  const articlesURL = articles.flatMap((post) => {
    const author = post.author?.node?.slug;
    if (!author || !post.slug) return [];
    return {
      url: `${baseUrl}/skribenter/${author}/${post.slug}`,
      lastModified: gmtToLastModified(post.modifiedGmt),
    };
  });

  return [
    ...AUTHOR_SLUGS.map((slug) => ({ url: `${baseUrl}/skribenter/${slug}` })),
    ...articlesURL,
  ];
}
