import GuideBreadcrumbs from "@/components/shared/breadcrumbs/guide-breadcrumbs";
import { guideTrail } from "@/lib/utils/seo/schema/build-breadcrumb-schema";
import { getPage } from "@/lib/api/pages/get-pages";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";

import Newsletter from "@/components/shared/newsletter/newsletter";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import AdMid from "@/components/shared/ads/default/mid";
import AdBottom from "@/components/shared/ads/default/bottom";
import { Suspense } from "react";
import PageHero from "@/components/shared/heroes/page-hero";
import LetterFilter from "@/components/features/ordlistan/letter-filter";
import WordsByLetter from "@/components/features/ordlistan/words-by-letter";
import alphabet from "@/json/alphabet.json";
import { guideLinks } from "@/components/shared/heroes/guide-links";
import type { RouteSearchParams } from "@/lib/utils/pagination-search-params";

type Props = {
  searchParams: Promise<RouteSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/ordlistan");

  return buildMetadata({
    path: "/ordlistan",
    seo: page?.seo,
    fallback: { title: "Ordlistan" },
  });
}

export default async function Words(props: Props) {
  const searchParams = await props.searchParams;
  const page = await getPage("/ordlistan");
  const activeFilter =
    typeof searchParams.filter === "string" ? searchParams.filter : undefined;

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
      <div className="layout bg-white">
        <nav className="w-full">
          <ul className="flex w-full flex-wrap justify-center gap-[1.6rem]">
            {alphabet.map((letter) => (
              <li key={letter.id}>
                <LetterFilter letter={letter} activeFilter={activeFilter} />
              </li>
            ))}
          </ul>
        </nav>
        <section className="py-10">
          <WordsByLetter searchParams={searchParams} />
        </section>
      </div>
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
