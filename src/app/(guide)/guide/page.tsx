import GuideBreadcrumbs from "@/components/shared/breadcrumbs/guide-breadcrumbs";
import { guideTrail } from "@/lib/utils/seo/schema/build-breadcrumb-schema";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import { getPage } from "@/lib/api/pages/get-pages";
import { notFound } from "next/navigation";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import AdMid from "@/components/shared/ads/default/mid";
import AdBottom from "@/components/shared/ads/default/bottom";
import { Suspense } from "react";
import PageHero from "@/components/shared/heroes/page-hero";
import { guideLinks } from "@/components/shared/heroes/guide-links";
import ExploreGuides from "@/components/shared/explore-guides";

async function getGuidePage() {
  const data = await getPage("/guide");
  return data;
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await getGuidePage();

  return buildMetadata({
    path: "/guide",
    seo: page?.seo,
    fallback: { title: "Guide" },
  });
}

export default async function GuidePage() {
  const page = await getGuidePage();

  if (!page) notFound();

  return (
    <>
      <PageHero
        breadcrumbs={<GuideBreadcrumbs crumbs={guideTrail()} />}
        page={page}
        links={guideLinks}
      />
      <Suspense fallback={<BannerSkeleton />}>
        <AdTop />
      </Suspense>
      <ExploreGuides />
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
