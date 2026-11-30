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
import GrapePagination from "@/components/features/druvguiden/grape-pagination";
import type { RouteSearchParams } from "@/lib/utils/pagination-search-params";

type Props = {
  searchParams: Promise<RouteSearchParams>;
  params: Promise<{ id: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/druvguiden");

  return buildMetadata({
    path: "/druvguiden",
    seo: page?.seo,
    fallback: { title: "Druvguiden" },
  });
}

const Druvguiden = async (props: Props) => {
  const searchParams = await props.searchParams;
  const page = await getPage("/druvguiden");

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
      <GrapePagination searchParams={searchParams} />
      <Suspense fallback={<BannerSkeleton />}>
        <AdMid />
      </Suspense>
      <Newsletter />
      <Suspense fallback={<BannerSkeleton />}>
        <AdBottom />
      </Suspense>
    </>
  );
};

export default Druvguiden;
