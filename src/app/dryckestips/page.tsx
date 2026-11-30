import { getPage } from "@/lib/api/pages/get-pages";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import DlTop from "@/components/shared/ads/dl/top";
import DlMid from "@/components/shared/ads/dl/mid";
import { Suspense } from "react";
import DrinkTipsHero from "@/components/features/dryckestips/drink-tips-hero";
import ExploreWineTips from "@/components/features/dryckestips/explore-wine-tips";
import type { RouteSearchParams } from "@/lib/utils/pagination-search-params";

type Props = {
  searchParams: Promise<RouteSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/dryckestips");

  return buildMetadata({
    path: "/dryckestips",
    seo: page?.seo,
    fallback: { title: "Dryckestips" },
  });
}

const DrinkTips = async (props: Props) => {
  const searchParams = await props.searchParams;
  const page = await getPage("/dryckestips");

  return (
    <>
      <DrinkTipsHero page={page} />
      <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
        <DlTop />
      </Suspense>
      <ExploreWineTips searchParams={searchParams} />
      <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
        <DlMid />
      </Suspense>
      <Newsletter />
    </>
  );
};

export default DrinkTips;
