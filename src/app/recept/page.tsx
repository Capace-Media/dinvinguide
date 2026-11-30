import RecipeHero from "@/components/features/recept/recipe-start-hero";

import { getPage } from "@/lib/api/pages/get-pages";
import { getRecipePage } from "@/lib/api/pages/get-pages";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import AdMid from "@/components/shared/ads/default/mid";
import AdBottom from "@/components/shared/ads/default/bottom";
import { Suspense } from "react";
import Drinks from "@/components/features/recept/drinks";
import Highlights from "@/components/features/recept/highlights";
import Ingredients from "@/components/features/recept/ingredients";
import Meals from "@/components/features/recept/meals";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/recept");

  return buildMetadata({
    path: "/recept",
    seo: page?.seo,
    fallback: { title: "Recept" },
  });
}

const Recipes = async () => {
  const recipes = getRecipePage();

  return (
    <>
      <RecipeHero promise={recipes} />
      <Suspense fallback={<BannerSkeleton />}>
        <AdTop />
      </Suspense>
      <Highlights />
      <Meals />
      <Suspense fallback={<BannerSkeleton />}>
        <AdMid />
      </Suspense>
      <Ingredients />
      <Drinks />
      <Suspense fallback={<BannerSkeleton />}>
        <AdBottom />
      </Suspense>
      <Newsletter />
    </>
  );
};

export default Recipes;
