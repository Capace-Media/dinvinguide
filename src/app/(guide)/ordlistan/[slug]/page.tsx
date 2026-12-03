import Newsletter from "@/components/shared/newsletter/newsletter";

import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdMid from "@/components/shared/ads/default/mid";
import { Suspense } from "react";
import { getWord } from "@/lib/api/words/get-words";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";

import ExploreGuides from "@/components/shared/explore-guides";
import WordArticle from "@/components/features/ordlistan/word/word-article";

type Props = {
  params: Promise<{ slug: string }>;
};

// Render each page the first time it is visited and cache it (ISR). A page that
// renders on every request streams under the root `loading.tsx` with status 200,
// so `notFound()` could not change the status. See `src/app/[...slug]/page.tsx`.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const page = await getWord(params.slug);

  return buildMetadata({
    path: `/ordlistan/${params.slug}`,
    seo: page?.seo,
    fallback: { title: page?.title ?? "Ordlistan" },
  });
}

export default async function WordDetailPage(props: Props) {
  const params = await props.params;
  const word = await getWord(params.slug);

  if (!word) {
    notFound();
  }

  return (
    <>
      <WordArticle word={word} />

      <ExploreGuides />
      <Suspense fallback={<BannerSkeleton />}>
        <AdMid />
      </Suspense>
      <Newsletter />
    </>
  );
}
