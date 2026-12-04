import { dehydrate, HydrationBoundary, noop } from "@tanstack/react-query";
import type { Metadata } from "next";
import { Suspense } from "react";
import DrinkTipList from "@/components/features/dryckestips/drink-tip-list";
import DrinkTipsHero from "@/components/features/dryckestips/drink-tips-hero";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import DlTop from "@/components/shared/ads/dl/top";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { getDlAds } from "@/lib/api/ads/get-ads";
import { getDrinkTipList } from "@/lib/api/drink-tips/get-drink-tip-list";
import { getPage } from "@/lib/api/pages/get-pages";
import { getQueryClient } from "@/lib/get-query-client";
import { drinkTipsQueryOptions } from "@/lib/queries/drink-tips";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/dryckestips");

  return buildMetadata({
    path: "/dryckestips",
    seo: page?.seo,
    fallback: { title: "Dryckestips" },
  });
}

export default async function DrinkTips() {
  // Prefetch the first page of drink tips on the server
  const queryClient = getQueryClient();
  const prefetch = queryClient
    .infiniteQuery(
      drinkTipsQueryOptions({}, async ({ after }) => {
        const tips = await getDrinkTipList({ after });
        if (!tips) throw new Error("Kunde inte hämta dryckestipsen");
        return tips;
      }),
    )
    // A failed prefetch leaves the list to load in the client.
    .catch(noop);
  const [page, ads] = await Promise.all([
    getPage("/dryckestips"),
    getDlAds(),
    prefetch,
  ]);

  return (
    <>
      <DrinkTipsHero page={page} />
      <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
        <DlTop />
      </Suspense>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <DrinkTipList ads={ads} />
      </HydrationBoundary>
      <Newsletter />
    </>
  );
}
