import Line from "@/components/shared/line";
import { getQueryClient } from "@/lib/get-query-client";
import { getPage } from "@/lib/api/pages/get-pages";
import { getPosts } from "@/lib/api/posts/get-posts";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import AdMid from "@/components/shared/ads/default/mid";
import { Suspense } from "react";
import AllArticles from "@/components/shared/post/articles";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/artiklar");

  return buildMetadata({
    path: "/artiklar",
    seo: page?.seo,
    fallback: { title: "Artiklar" },
  });
}

async function fetchPosts({ pageParam }: { pageParam: string }) {
  const posts = await getPosts({ first: 16, after: pageParam || undefined });

  return { posts };
}

const Articles = async () => {
  const queryClient = getQueryClient();

  // Prefetch the initial page of articles on the server
  await queryClient.prefetchInfiniteQuery({
    queryKey: ["articles", "", "", ""],
    queryFn: fetchPosts,
    initialPageParam: "",
    getNextPageParam: (lastPage: Awaited<ReturnType<typeof fetchPosts>>) =>
      lastPage?.posts?.pageInfo?.hasNextPage
        ? lastPage.posts.pageInfo.endCursor
        : undefined,
  });

  return (
    <>
      <div className="layout bg-white pt-20">
        <Line />
      </div>
      <Suspense fallback={<BannerSkeleton />}>
        <AdTop />
      </Suspense>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <AllArticles title="Utforska alla våra artiklar" />
      </HydrationBoundary>
      <Suspense fallback={<BannerSkeleton />}>
        <AdMid />
      </Suspense>
      <Newsletter />
    </>
  );
};

export default Articles;
