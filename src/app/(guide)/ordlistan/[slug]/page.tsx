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

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const page = await getWord(params.slug);

  return buildMetadata({
    path: `/ordlistan/${params.slug}`,
    seo: page?.seo,
    fallback: { title: page?.title ?? "Ordlistan" },
  });
}

const WordDetailPage = async (props: Props) => {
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
};

export default WordDetailPage;
