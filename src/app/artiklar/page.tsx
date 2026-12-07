import Line from "@/components/shared/line";
import { getQueryClient } from "@/lib/get-query-client";
import { getDefaultAds } from "@/lib/api/ads/get-ads";
import { getPage } from "@/lib/api/pages/get-pages";
import { getPosts } from "@/lib/api/posts/get-posts";
import { dehydrate, HydrationBoundary, noop } from "@tanstack/react-query";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import { Suspense } from "react";
import AllArticles from "@/components/shared/post/articles";
import { ARTICLES_PER_PAGE } from "@/lib/api/posts/post-list-constants";
import { articlesQueryOptions } from "@/lib/queries/articles";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/artiklar");

  return buildMetadata({
    path: "/artiklar",
    seo: page?.seo,
    fallback: { title: "Artiklar" },
  });
}

export default async function Articles() {
  const queryClient = getQueryClient();

  // Prefetch the first page of articles on the server
  const prefetch = queryClient
    .infiniteQuery(
      articlesQueryOptions({}, async ({ after }) => {
        const posts = await getPosts({ first: ARTICLES_PER_PAGE, after });
        if (!posts) throw new Error("Kunde inte hämta artiklarna");
        return posts;
      }),
    )
    // A failed prefetch leaves the list to load in the client.
    .catch(noop);
  const [ads] = await Promise.all([getDefaultAds(), prefetch]);

  return (
    <>
      <div className="layout bg-white pt-10">
        <Line />
      </div>
      <Suspense fallback={<BannerSkeleton />}>
        <AdTop />
      </Suspense>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <AllArticles title="Utforska alla våra artiklar" ads={ads} />
      </HydrationBoundary>
      <Newsletter />
    </>
  );
}
