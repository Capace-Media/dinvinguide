import { getPage } from "@/lib/api/pages/get-pages";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import { notFound } from "next/navigation";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import DlTop from "@/components/shared/ads/dl/top";
import DlMid from "@/components/shared/ads/dl/mid";
import DlBottom from "@/components/shared/ads/dl/bottom";
import { Suspense } from "react";
import DLHero from "@/components/shared/heroes/dl-hero";
import TopListLinks from "@/components/shared/top-list-links";
import TopListCategories from "@/components/features/dryckeslistan/top-list-categories";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/topplistor");

  return buildMetadata({
    path: "/dryckeslistan",
    seo: page?.seo,
    fallback: { title: "Dryckeslistan" },
  });
}

const TopList = async () => {
  const page = await getPage("/topplistor");
  if (!page) notFound();

  return (
    <>
      <DLHero hero={page} />
      <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
        <DlTop />
      </Suspense>
      <TopListCategories />
      <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
        <DlMid />
      </Suspense>
      <TopListLinks />
      <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
        <DlBottom />
      </Suspense>
      <Newsletter />
    </>
  );
};

export default TopList;
