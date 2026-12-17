import { getDefaultAds } from "@/lib/api/ads/get-ads";
import { getAuthor } from "@/lib/api/authors/get-authors";

import ExplorePages from "@/components/shared/explore-pages";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import { Suspense } from "react";

import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import Link from "next/link";
import { notFound } from "next/navigation";
import AuthorHero from "@/components/features/skribenter/skribent/author-hero";
import AllArticles from "@/components/shared/post/articles";
import JsonLd from "@/components/shared/json-ld";
import { buildProfileSchema } from "@/lib/utils/seo/schema/build-profile-schema";

// The listed authors are built ahead; any other username is rendered on the
// first visit and cached (ISR). A page that renders on every request streams
// under the root `loading.tsx` with status 200, so `notFound()` could not
// change the status. See `src/app/[...slug]/page.tsx`.
export async function generateStaticParams() {
  return [
    { slug: "fredrikschelin" },
    { slug: "anders" },
    { slug: "sofiaander" },
    { slug: "magnus" },
  ];
}

type Props = {
  params: Promise<{ slug: string }>;
};

async function getAuthorData(id: string) {
  const data = await getAuthor(id);
  if (!data) return null;

  return { ...data, posts: data.posts?.pageInfo?.total };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const page = await getAuthorData(slug);

  return buildMetadata({
    path: `/skribenter/${slug}`,
    seo: page?.seo,
    fallback: { title: page?.name ?? "Skribenter" },
    image: {
      url: page?.acf_user?.bild?.mediaItemUrl,
      alt: page?.acf_user?.bild?.altText,
    },
    type: "profile",
    article: page?.username
      ? {
          authors: [
            {
              name: page.name,
              url: `${process.env.NEXT_PUBLIC_SITE_URL}/skribenter/${page.username}`,
            },
          ],
        }
      : undefined,
  });
}

export default async function SingleAuthorPage(props: Props) {
  const params = await props.params;

  const [data, ads] = await Promise.all([
    getAuthorData(params?.slug),
    getDefaultAds(),
  ]);

  if (!data) {
    return notFound();
  }

  const profileSchema = buildProfileSchema(
    data,
    process.env.NEXT_PUBLIC_SITE_URL ?? "",
  );

  return (
    <div key={params?.slug}>
      {profileSchema && <JsonLd json={profileSchema} id="profile-schema" />}
      <AuthorHero author={data} />
      <Suspense fallback={<BannerSkeleton />}>
        <AdTop />
      </Suspense>
      <div className="layout flex gap-2 bg-white text-brand-gray">
        <Link href="/" className="text-brand-primary">
          Hem
        </Link>{" "}
        /{" "}
        <Link href="/skribenter" className="text-brand-primary">
          Skribenter
        </Link>{" "}
        / <p className="text-brand-dark">{data?.name}</p>
      </div>
      <div id="articles">
        <AllArticles
          authorName={params?.slug}
          title={`${data?.firstName + (data?.firstName?.endsWith("s") ? "" : "s")} artiklar`}
          ads={ads}
        />
      </div>
      <ExplorePages />
      <Newsletter />
    </div>
  );
}
