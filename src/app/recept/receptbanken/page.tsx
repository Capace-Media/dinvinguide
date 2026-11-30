import { getPage } from "@/lib/api/pages/get-pages";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import AdMid from "@/components/shared/ads/default/mid";
import { Suspense } from "react";
import SectionSeparator from "@/components/shared/section-separator";
import RecipeBankRecipes from "@/components/features/recept/receptbanken/recipe-bank-recipes";
import type { RouteSearchParams } from "@/lib/utils/pagination-search-params";

type Props = {
  searchParams: Promise<RouteSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/recept");

  return buildMetadata({
    path: "/recept/receptbanken",
    seo: page?.seo,
    fallback: { title: "Receptbanken" },
  });
}

const RecipesBank = async (props: Props) => {
  const searchParams = await props.searchParams;

  return (
    <div>
      <Suspense fallback={<BannerSkeleton />}>
        <AdTop />
      </Suspense>
      <RecipeBankRecipes searchParams={searchParams} />
      <SectionSeparator />
      <Suspense fallback={<BannerSkeleton />}>
        <AdMid />
      </Suspense>
      <Newsletter />
    </div>
  );
};

export default RecipesBank;
