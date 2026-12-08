import { dehydrate, HydrationBoundary, noop } from "@tanstack/react-query";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Ingredients from "@/components/features/recept/ingredients";
import Meals from "@/components/features/recept/meals";
import RecipeList from "@/components/features/recept/recipe-list/recipe-list";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { getDefaultAds } from "@/lib/api/ads/get-ads";
import { getChefRecipes } from "@/lib/api/recipes/get-recipes";
import { RECIPES_PER_PAGE } from "@/lib/api/recipes/recipe-list-constants";
import { getQueryClient } from "@/lib/get-query-client";
import { recipesQueryOptions } from "@/lib/queries/recipes";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";

// The chefs are rendered on the first visit and cached (ISR). A page that
// renders on every request streams under the root `loading.tsx` with status
// 200, so `notFound()` could not change the status. See
// `src/app/[...slug]/page.tsx`.
export async function generateStaticParams() {
  return [];
}

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const chef = await getChefRecipes(slug, {
    first: RECIPES_PER_PAGE,
    search: "",
  });

  return buildMetadata({
    path: `/recept/kockar/${slug}`,
    fallback: { title: chef?.name ? `Recept av ${chef.name}` : "Kockar" },
  });
}

export default async function Chef(props: Props) {
  const { slug } = await props.params;

  // The chef and the first page of recipes in one request.
  const chef = await getChefRecipes(slug, {
    first: RECIPES_PER_PAGE,
    search: "",
  });
  if (!chef) notFound();

  // Prefetch the first page of recipes on the server
  const queryClient = getQueryClient();
  const prefetch = queryClient
    .infiniteQuery(
      recipesQueryOptions({ chef: slug }, async () => {
        if (!chef.recipes) throw new Error("Kunde inte hämta recepten");
        return chef.recipes;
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
              <p className="text-[14px] uppercase">kockar</p>
              <h1 className="capitalize">{chef.name}</h1>
            </>
          }
          chef={slug}
          ads={ads}
        />
      </HydrationBoundary>
      <Meals />
      <Ingredients />
      <Newsletter />
    </div>
  );
}
