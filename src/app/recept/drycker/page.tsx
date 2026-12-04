import RecipeCategoryTemplate from "@/components/features/recept/category/recipe-category-template";
import { getPage } from "@/lib/api/pages/get-pages";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/recept/drycker");

  return buildMetadata({
    path: "/recept/drycker",
    seo: page?.seo,
    fallback: { title: "Drycker till recept" },
  });
}

export default function Drycker() {
  return <RecipeCategoryTemplate slug="drycker" />;
}
