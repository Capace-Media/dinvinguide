import { dehydrate, HydrationBoundary, noop } from "@tanstack/react-query";
import type { Metadata } from "next";
import { Suspense } from "react";
import RecipeList from "@/components/features/recept/recipe-list/recipe-list";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import Newsletter from "@/components/shared/newsletter/newsletter";
import SectionSeparator from "@/components/shared/section-separator";
import { getDefaultAds } from "@/lib/api/ads/get-ads";
import { getPage } from "@/lib/api/pages/get-pages";
import { getRecipeList } from "@/lib/api/recipes/get-recipe-list";
import { getQueryClient } from "@/lib/get-query-client";
import { recipesQueryOptions } from "@/lib/queries/recipes";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/recept");

  return buildMetadata({
    path: "/recept/receptbanken",
    seo: page?.seo,
    fallback: { title: "Receptbanken" },
  });
}

export default async function RecipesBank() {
  // Prefetch the first page of recipes on the server
  const queryClient = getQueryClient();
  const prefetch = queryClient
    .infiniteQuery(
      recipesQueryOptions({}, async ({ after }) => {
        const recipes = await getRecipeList({ after });
        if (!recipes) throw new Error("Kunde inte hämta recepten");
        return recipes;
      }),
    )
    // A failed prefetch leaves the list to load in the client.
    .catch(noop);
  const [ads] = await Promise.all([getDefaultAds(), prefetch]);

  return (
    <div>
      <Suspense fallback={<BannerSkeleton />}>
        <AdTop />
      </Suspense>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <RecipeList
          heading={
            <>
              <p className="text-[14px] uppercase">receptbanken</p>
              <h1>Utforska alla recept</h1>
            </>
          }
          ads={ads}
        />
      </HydrationBoundary>
      <SectionSeparator />
      <Newsletter />
    </div>
  );
}
