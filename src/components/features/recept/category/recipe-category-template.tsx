import { dehydrate, HydrationBoundary, noop } from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Ingredients from "@/components/features/recept/ingredients";
import Meals from "@/components/features/recept/meals";
import RecipeList from "@/components/features/recept/recipe-list/recipe-list";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import Line from "@/components/shared/line";
import Newsletter from "@/components/shared/newsletter/newsletter";
import SectionSeparator from "@/components/shared/section-separator";
import { getDefaultAds } from "@/lib/api/ads/get-ads";
import {
  getRecipeList,
  recipeCategoryUri,
} from "@/lib/api/recipes/get-recipe-list";
import { getRecipeCategory } from "@/lib/api/recipes/get-recipes";
import type { RecipeMainCategory } from "@/lib/api/recipes/recipe-list-constants";
import { getQueryClient } from "@/lib/get-query-client";
import { recipesQueryOptions } from "@/lib/queries/recipes";

interface RecipeCategoryTemplateProps {
  slug: string;
  // The top-level category of a child category, e.g. `maltider`.
  mainSlug?: RecipeMainCategory;
}

export default async function RecipeCategoryTemplate({
  slug,
  mainSlug,
}: RecipeCategoryTemplateProps) {
  // Shared with the page's `generateMetadata`, so one request per render.
  const category = await getRecipeCategory(recipeCategoryUri(slug, mainSlug));
  if (!category) notFound();

  // Prefetch the first page of recipes on the server
  const queryClient = getQueryClient();
  const prefetch = queryClient
    .infiniteQuery(
      recipesQueryOptions({ category: slug, main: mainSlug }, async () => {
        const recipes = await getRecipeList({ category: slug, main: mainSlug });
        if (!recipes) throw new Error("Kunde inte hämta recepten");
        return recipes;
      }),
    )
    // A failed prefetch leaves the list to load in the client.
    .catch(noop);
  const [ads] = await Promise.all([getDefaultAds(), prefetch]);

  return (
    <>
      <div className="layout bg-white pt-10">
        <Line />
      </div>
      <Suspense fallback={<BannerSkeleton />}>
        <AdTop />
      </Suspense>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <RecipeList
          heading={
            <>
              <p className="text-[14px] uppercase">{mainSlug}</p>
              <h1 className="capitalize">{category.name}</h1>
            </>
          }
          category={slug}
          main={mainSlug}
          ads={ads}
        />
      </HydrationBoundary>

      <SectionSeparator />

      <Meals />
      <Ingredients />

      <Newsletter />
    </>
  );
}
