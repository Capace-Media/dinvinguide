import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import GuideBreadcrumbs from "@/components/shared/breadcrumbs/guide-breadcrumbs";
import { guideTrail } from "@/lib/utils/seo/schema/build-breadcrumb-schema";
import { Suspense } from "react";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import AdMid from "@/components/shared/ads/default/mid";
import AdBottom from "@/components/shared/ads/default/bottom";
import PageHero from "@/components/shared/heroes/page-hero";
import { guideLinks } from "@/components/shared/heroes/guide-links";
import GuideListing from "@/components/features/guides/guide-listing";
import { getPage } from "@/lib/api/pages/get-pages";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/skolor");

  return buildMetadata({
    path: "/vinskolan",
    seo: page?.seo,
    fallback: { title: "Vinskolan" },
  });
}

const WineSchools = async () => {
  const page = await getPage("/skolor");

  return (
    <>
      <PageHero
        breadcrumbs={<GuideBreadcrumbs crumbs={guideTrail("vinskolan")} />}
        page={page}
        links={guideLinks}
        guide="Alla Guider"
      />
      <Suspense fallback={<BannerSkeleton />}>
        <AdTop />
      </Suspense>
      <GuideListing
        guide="school"
        title="Skolor hos DinVinguide"
        uri="/vinskolan"
        idString="wineSchool"
      />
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

export default WineSchools;
