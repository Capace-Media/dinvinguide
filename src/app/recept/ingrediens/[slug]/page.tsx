import RecipeCategoryTemplate from "@/components/features/recept/category/recipe-category-template";
import {
  getRecipeCategory,
  getRecipeCategoryChildSlugs,
} from "@/lib/api/recipes/get-recipes";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const page = await getRecipeCategory(
    `/receptkategorier/ingrediens/${params.slug}`,
  );

  return buildMetadata({
    path: `/recept/ingrediens/${params.slug}`,
    seo: page?.seo,
    fallback: { title: "Recept efter ingrediens" },
  });
}

export async function generateStaticParams() {
  const slugs = await getRecipeCategoryChildSlugs("ingrediens", 10);
  return slugs.map((slug) => ({ slug }));
}

export default async function Ingredients(props: Props) {
  const params = await props.params;
  return <RecipeCategoryTemplate slug={params.slug} mainSlug="ingrediens" />;
}
