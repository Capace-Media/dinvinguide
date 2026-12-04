import { dehydrate, HydrationBoundary, noop } from "@tanstack/react-query";
import type { Metadata } from "next";
import { Suspense } from "react";
import WordList from "@/components/features/ordlistan/word-list";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdBottom from "@/components/shared/ads/default/bottom";
import AdTop from "@/components/shared/ads/default/top";
import GuideBreadcrumbs from "@/components/shared/breadcrumbs/guide-breadcrumbs";
import { guideLinks } from "@/components/shared/heroes/guide-links";
import PageHero from "@/components/shared/heroes/page-hero";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { getDefaultAds } from "@/lib/api/ads/get-ads";
import { getPage } from "@/lib/api/pages/get-pages";
import { getWordList } from "@/lib/api/words/get-word-list";
import { getQueryClient } from "@/lib/get-query-client";
import { wordsQueryOptions } from "@/lib/queries/words";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import { guideTrail } from "@/lib/utils/seo/schema/build-breadcrumb-schema";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/ordlistan");

  return buildMetadata({
    path: "/ordlistan",
    seo: page?.seo,
    fallback: { title: "Ordlistan" },
  });
}

export default async function Words() {
  // Prefetch the words of the first letter on the server
  const queryClient = getQueryClient();
  const prefetch = queryClient
    .infiniteQuery(
      wordsQueryOptions("a", async ({ after }) => {
        const words = await getWordList({ letter: "a", after });
        if (!words) throw new Error("Kunde inte hämta orden");
        return words;
      }),
    )
    // A failed prefetch leaves the list to load in the client.
    .catch(noop);
  const [page, ads] = await Promise.all([
    getPage("/ordlistan"),
    getDefaultAds(),
    prefetch,
  ]);

  return (
    <>
      <PageHero
        breadcrumbs={<GuideBreadcrumbs crumbs={guideTrail("ordlistan")} />}
        page={page}
        links={guideLinks}
        guide="Våra guider"
      />
      <Suspense fallback={<BannerSkeleton />}>
        <AdTop />
      </Suspense>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <WordList ads={ads} />
      </HydrationBoundary>
      <Newsletter />
      <Suspense fallback={<BannerSkeleton />}>
        <AdBottom />
      </Suspense>
    </>
  );
}
