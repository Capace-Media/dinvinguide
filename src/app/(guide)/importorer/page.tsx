import GuideBreadcrumbs from "@/components/shared/breadcrumbs/guide-breadcrumbs";
import { guideTrail } from "@/lib/utils/seo/schema/build-breadcrumb-schema";
import PageHero from "@/components/shared/heroes/page-hero";
import { guideLinks } from "@/components/shared/heroes/guide-links";
import { getPage } from "@/lib/api/pages/get-pages";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";

import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import AdMid from "@/components/shared/ads/default/mid";
import AdBottom from "@/components/shared/ads/default/bottom";
import { Suspense } from "react";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { getSuppliers } from "@/app/actions/suppliers";
import SuppliersList from "@/components/features/importorer/suppliers-list";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/importorer");

  return buildMetadata({
    path: "/importorer",
    seo: page?.seo,
    fallback: { title: "Svenska importörer" },
  });
}

export default async function ProducenterPage() {
  const data = await getPage("/importorer");

  const queryClient = new QueryClient();
  // Must be awaited: dehydrate() runs immediately, so without this the client
  // receives an empty cache and refetches the supplier list on every load.
  await queryClient.prefetchQuery({
    queryKey: ["suppliers"],
    queryFn: () => getSuppliers({}),
  });
  return (
    <>
      <PageHero
        breadcrumbs={<GuideBreadcrumbs crumbs={guideTrail("importorer")} />}
        page={data}
        links={guideLinks}
      />
      <Suspense fallback={<BannerSkeleton />}>
        <AdTop />
      </Suspense>
      <HydrationBoundary state={dehydrate(queryClient)}>
        {/* SuppliersList calls useSearchParams(). Without a Suspense boundary
            around it, Next bails the whole route out of static prerendering,
            which baked every Suspense fallback on this page — including the
            three ad slots — into the static HTML. */}
        <Suspense fallback={null}>
          <SuppliersList />
        </Suspense>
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
