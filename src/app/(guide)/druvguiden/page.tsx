import GuideBreadcrumbs from "@/components/shared/breadcrumbs/guide-breadcrumbs";
import { guideTrail } from "@/lib/utils/seo/schema/build-breadcrumb-schema";
import { getPage } from "@/lib/api/pages/get-pages";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";

import { Suspense } from "react";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import AdMid from "@/components/shared/ads/default/mid";
import AdBottom from "@/components/shared/ads/default/bottom";
import PageHero from "@/components/shared/heroes/page-hero";
import { guideLinks } from "@/components/shared/heroes/guide-links";
import GrapeList from "@/components/features/druvguiden/grape-list";
import { getGrapes } from "@/lib/api/grapes/get-grapes";
import { GRAPES_PER_PAGE } from "@/lib/api/grapes/grape-list-constants";
import { getQueryClient } from "@/lib/get-query-client";
import { grapesQueryOptions } from "@/lib/queries/grapes";
import { dehydrate, HydrationBoundary, noop } from "@tanstack/react-query";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/druvguiden");

  return buildMetadata({
    path: "/druvguiden",
    seo: page?.seo,
    fallback: { title: "Druvguiden" },
  });
}

export default async function Druvguiden() {
  const page = await getPage("/druvguiden");

  // Prefetch the first page of grapes on the server
  const queryClient = getQueryClient();
  await queryClient
    .infiniteQuery(
      grapesQueryOptions({}, async ({ after }) => {
        const grapes = await getGrapes(undefined, {
          first: GRAPES_PER_PAGE,
          after,
          search: "",
        });
        if (!grapes) throw new Error("Kunde inte hämta druvorna");
        return grapes;
      }),
    )
    // A failed prefetch leaves the list to load in the client.
    .catch(noop);

  return (
    <>
      <PageHero
        breadcrumbs={<GuideBreadcrumbs crumbs={guideTrail("druvor")} />}
        page={page}
        links={guideLinks}
      />
      <Suspense fallback={<BannerSkeleton />}>
        <AdTop />
      </Suspense>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <GrapeList />
      </HydrationBoundary>
      <Suspense fallback={<BannerSkeleton />}>
        <AdMid />
      </Suspense>
      <Newsletter />
      <Suspense fallback={<BannerSkeleton />}>
        <AdBottom />
      </Suspense>
    </>
  );
}
