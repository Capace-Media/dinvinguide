import { getPage } from "@/lib/api/pages/get-pages";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import DlTop from "@/components/shared/ads/dl/top";
import DlMid from "@/components/shared/ads/dl/mid";
import DlBottom from "@/components/shared/ads/dl/bottom";
import { Suspense } from "react";
import DLHero from "@/components/shared/heroes/dl-hero";
import TopListLinks from "@/components/shared/top-list-links";
import WineExplorer from "@/components/features/dryckesutforskaren/wine-explorer";
import handleParse from "@/lib/utils/handle-parse";
import type { RouteSearchParams } from "@/lib/utils/pagination-search-params";
async function getSEO() {
  const data = await getPage("/dryckesutforskaren");
  return data;
}

type Props = {
  searchParams: Promise<RouteSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getSEO();

  return buildMetadata({
    path: "/dryckesutforskaren",
    seo: page?.seo,
    fallback: { title: "Dryckesutforskaren" },
  });
}

const Drinks = async (props: Props) => {
  const searchParams = await props.searchParams;
  const page = await getSEO();

  return (
    <>
      <DLHero hero={page} id="dryckesutforskaren" />
      <section className="layout py-5 md:py-12">
        {handleParse(page?.page_content?.intro ?? "")}
      </section>
      <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
        <DlTop />
      </Suspense>
      <WineExplorer searchParams={searchParams} />
      <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
        <DlMid />
      </Suspense>
      <TopListLinks />
      <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
        <DlBottom />
      </Suspense>
    </>
  );
};

export default Drinks;
