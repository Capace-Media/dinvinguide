import { dehydrate, HydrationBoundary, noop } from "@tanstack/react-query";
import type { Metadata } from "next";
import { Suspense } from "react";
import SuppliersList from "@/components/features/importorer/suppliers-list";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdBottom from "@/components/shared/ads/default/bottom";
import AdTop from "@/components/shared/ads/default/top";
import GuideBreadcrumbs from "@/components/shared/breadcrumbs/guide-breadcrumbs";
import { guideLinks } from "@/components/shared/heroes/guide-links";
import PageHero from "@/components/shared/heroes/page-hero";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { getDefaultAds } from "@/lib/api/ads/get-ads";
import { getPage } from "@/lib/api/pages/get-pages";
import { getSupplierList } from "@/lib/api/suppliers/get-supplier-list";
import { getQueryClient } from "@/lib/get-query-client";
import { suppliersQueryOptions } from "@/lib/queries/suppliers";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import { guideTrail } from "@/lib/utils/seo/schema/build-breadcrumb-schema";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/importorer");

  return buildMetadata({
    path: "/importorer",
    seo: page?.seo,
    fallback: { title: "Svenska importörer" },
  });
}

export default async function SuppliersPage() {
  // Prefetch the first page of suppliers on the server
  const queryClient = getQueryClient();
  const prefetch = queryClient
    .infiniteQuery(
      suppliersQueryOptions({}, async ({ after }) => {
        const suppliers = await getSupplierList({ after });
        if (!suppliers) throw new Error("Kunde inte hämta importörerna");
        return suppliers;
      }),
    )
    // A failed prefetch leaves the list to load in the client.
    .catch(noop);
  const [page, ads] = await Promise.all([
    getPage("/importorer"),
    getDefaultAds(),
    prefetch,
  ]);

  return (
    <>
      <PageHero
        breadcrumbs={<GuideBreadcrumbs crumbs={guideTrail("importorer")} />}
        page={page}
        links={guideLinks}
      />
      <Suspense fallback={<BannerSkeleton />}>
        <AdTop />
      </Suspense>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <SuppliersList ads={ads} />
      </HydrationBoundary>
      <Newsletter />
      <Suspense fallback={<BannerSkeleton />}>
        <AdBottom />
      </Suspense>
    </>
  );
}
