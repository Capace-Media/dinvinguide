import { dehydrate, HydrationBoundary, noop } from "@tanstack/react-query";
import type { Metadata } from "next";
import { Suspense } from "react";
import DrinkList from "@/components/features/dryckesutforskaren/drink-list";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import DlBottom from "@/components/shared/ads/dl/bottom";
import DlTop from "@/components/shared/ads/dl/top";
import DLHero from "@/components/shared/heroes/dl-hero";
import TopListLinks from "@/components/shared/top-list-links";
import { getDlAds } from "@/lib/api/ads/get-ads";
import { getDrinkList } from "@/lib/api/drinks/get-drink-list";
import { getPage } from "@/lib/api/pages/get-pages";
import { getQueryClient } from "@/lib/get-query-client";
import { drinksQueryOptions } from "@/lib/queries/drinks";
import handleParse from "@/lib/utils/handle-parse";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/dryckesutforskaren");

  return buildMetadata({
    path: "/dryckesutforskaren",
    seo: page?.seo,
    fallback: { title: "Dryckesutforskaren" },
  });
}

export default async function Drinks() {
  // Prefetch the first page of drinks on the server
  const queryClient = getQueryClient();
  const prefetch = queryClient
    .infiniteQuery(
      drinksQueryOptions({}, async ({ after }) => {
        const drinks = await getDrinkList({ after });
        if (!drinks) throw new Error("Kunde inte hämta dryckerna");
        return drinks;
      }),
    )
    // A failed prefetch leaves the list to load in the client.
    .catch(noop);
  const [page, ads] = await Promise.all([
    getPage("/dryckesutforskaren"),
    getDlAds(),
    prefetch,
  ]);

  return (
    <>
      <DLHero hero={page} id="dryckesutforskaren" />
      <section className="layout py-5 md:py-12">
        {handleParse(page?.page_content?.intro ?? "")}
      </section>
      <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
        <DlTop />
      </Suspense>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <DrinkList ads={ads} />
      </HydrationBoundary>
      <TopListLinks />
      <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
        <DlBottom />
      </Suspense>
    </>
  );
}
