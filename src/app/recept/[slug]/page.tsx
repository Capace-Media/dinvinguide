import RecipeTemplate from "@/components/features/recept/recipe/recipe-template";
import {
  getPreviewRecipe,
  getRecipe,
  getRecipeSlugs,
} from "@/lib/api/recipes/get-recipes";
import type { Metadata } from "next";
import type { RouteSearchParams } from "@/lib/utils/route-search-params";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";

import buildRecipeSchema from "@/lib/utils/seo/schema/build-recipe-schema";
import JsonLd from "@/components/shared/json-ld";

interface RecipeProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RouteSearchParams>;
}

export async function generateMetadata(props: RecipeProps): Promise<Metadata> {
  const params = await props.params;
  const page = await getRecipe(`/recept/${params.slug}`);

  return buildMetadata({
    path: `/recept/${params.slug}`,
    seo: page?.seo,
    fallback: { title: page?.title ?? "Recept" },
    type: "article",
    article: {
      publishedTime: page?.seo?.opengraphPublishedTime,
      modifiedTime: page?.seo?.opengraphModifiedTime,
    },
  });
}

export async function generateStaticParams() {
  const slugs = await getRecipeSlugs();
  return slugs.map((slug) => ({ slug }));
}

async function getRecipeData(params: { slug: string }) {
  const { isEnabled } = await draftMode();
  if (isEnabled) {
    return getPreviewRecipe(parseInt(params.slug, 10));
  }
  return getRecipe(`/recept/${params.slug}`);
}

export default async function Recipe(props: RecipeProps) {
  const params = await props.params;

  const data = await getRecipeData(params);

  if (!data) {
    notFound();
  }

  const jsonLd = buildRecipeSchema({ recipe: data });

  return (
    <>
      <JsonLd json={jsonLd} id="recipe-schema" />
      <RecipeTemplate recipe={data} />
    </>
  );
}
