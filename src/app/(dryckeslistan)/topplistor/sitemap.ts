import { getToplistPaths } from "@/lib/api/drinks/get-drinks";
import { gmtToLastModified } from "@/lib/utils/seo/sitemaps";
import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL;

  const data = await getToplistPaths();

  return data.map((topList) => ({
    url: `${baseUrl}/topplistor/${topList.slug}`,
    lastModified: gmtToLastModified(topList.modifiedGmt),
  }));
}
