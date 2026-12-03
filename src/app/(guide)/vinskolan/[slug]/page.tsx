import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import GuideBreadcrumbs from "@/components/shared/breadcrumbs/guide-breadcrumbs";
import { guideTrail } from "@/lib/utils/seo/schema/build-breadcrumb-schema";
import { Suspense } from "react";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import PostCard from "@/components/shared/post/post-card";
import PageHero from "@/components/shared/heroes/page-hero";
import { guideLinks } from "@/components/shared/heroes/guide-links";
import { getPage } from "@/lib/api/pages/get-pages";
import { getSchoolPosts } from "@/lib/api/posts/get-posts";
import { notFound } from "next/navigation";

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
  const { slug } = await props.params;
  const page = await getPage(`/skolor/${slug}`);

  return buildMetadata({
    path: `/vinskolan/${slug}`,
    seo: page?.seo,
    fallback: { title: page?.title ?? "Vinskolan" },
  });
}

export default async function WineSchool(props: Props) {
  const { slug } = await props.params;
  const [page, posts] = await Promise.all([
    getPage(`/skolor/${slug}`),
    getSchoolPosts(`/skolor/${slug}`),
  ]);

  if (!posts) {
    notFound();
  }

  return (
    <>
      <PageHero
        breadcrumbs={
          <GuideBreadcrumbs
            crumbs={guideTrail("vinskolan", {
              name: page?.title ?? slug,
              path: `/vinskolan/${slug}`,
            })}
          />
        }
        page={page}
        links={guideLinks}
        guide="Vinskolan"
      />
      <Suspense fallback={<BannerSkeleton />}>
        <AdTop />
      </Suspense>
      {posts.length > 0 ? (
        <div className="layout contain bg-white">
          <ul className="grid gap-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </ul>
        </div>
      ) : null}
      <Newsletter />
    </>
  );
}
