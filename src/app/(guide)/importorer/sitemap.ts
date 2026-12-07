import { getSupplierSitemap } from "@/lib/api/sitemaps/get-sitemaps";
import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const suppliers = await getSupplierSitemap();

  return suppliers.map((supplier) => ({
    url: `${baseUrl}/importorer/${supplier.slug}`,
    lastModified: supplier.modifiedGmt ?? undefined,
  }));
}
