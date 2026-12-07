import { getRecipeSitemap } from "@/lib/api/sitemaps/get-sitemaps";
import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL;

  const recipes = await getRecipeSitemap();

  const recipeURL = recipes.map((post) => ({
    url: `${baseUrl}/recept/${post.slug}`,
    lastModified: post.modifiedGmt ?? undefined,
  }));

  return [
    { url: `${baseUrl}/recept/drycker` },
    { url: `${baseUrl}/recept/receptbanken` },
    ...recipeURL,
  ];
}
