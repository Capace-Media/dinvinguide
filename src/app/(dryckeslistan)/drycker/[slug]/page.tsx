import { getDrink, getPreviewDrink } from "@/lib/api/drinks/get-drinks";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import DlTop from "@/components/shared/ads/dl/top";
import DlMid from "@/components/shared/ads/dl/mid";
import DlBottom from "@/components/shared/ads/dl/bottom";
import { Suspense } from "react";
import DLHero from "@/components/shared/heroes/dl-hero";
import TopListLinks from "@/components/shared/top-list-links";
import DrinkDetails from "@/components/features/drycker/drink/drink";
import RelatedRecipes from "@/components/features/drycker/drink/related-recipes";

type Props = {
  params: Promise<{ slug: string }>;
};

// Render each page the first time it is visited and cache it (ISR). A page that
// renders on every request streams under the root `loading.tsx` with status 200,
// so `notFound()` could not change the status. See `src/app/[...slug]/page.tsx`.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const page = await getDrink(`/drycker/${params.slug}`);

  return buildMetadata({
    path: `/drycker/${params.slug}`,
    seo: page?.seo,
    fallback: { title: page?.title ?? "Drycker" },
  });
}

async function getDrinkData(slug: string) {
  const { isEnabled } = await draftMode();
  if (isEnabled) {
    return getPreviewDrink(parseInt(slug, 10));
  }
  return getDrink(`/drycker/${slug}`);
}

export default async function Drink(props: Props) {
  const params = await props.params;
  const drink = await getDrinkData(params.slug);

  if (!drink) {
    notFound();
  }

  const recipes = drink.acf_drinks?.passarTillRecept;

  return (
    <>
      <DLHero
        hero={drink}
        drinkType={drink.acf_drinks?.dryckestyper?.slug ?? undefined}
      />
      <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
        <DlTop />
      </Suspense>
      <DrinkDetails drink={drink} />
      <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
        <DlMid />
      </Suspense>
      {recipes && (
        <>
          {recipes[0] && <RelatedRecipes recipe={recipes[0]} />}
          <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
            <DlBottom />
          </Suspense>
        </>
      )}
      <TopListLinks />
    </>
  );
}
