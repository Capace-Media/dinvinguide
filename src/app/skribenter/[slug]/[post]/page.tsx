import GuideBreadcrumbs from "@/components/shared/breadcrumbs/guide-breadcrumbs";
import JsonLd from "@/components/shared/json-ld";
import PostTemplate from "@/components/shared/post/post-template";
import {
  getPost,
  getPostPaths,
  getPreviewPost,
} from "@/lib/api/posts/get-posts";
import { buildPostArticleSchema } from "@/lib/utils/json-ld-schemas/build-post-article-schema";

import type { Metadata } from "next";
import type { RouteSearchParams } from "@/lib/utils/route-search-params";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import { articleTrail } from "@/lib/utils/seo/schema/build-breadcrumb-schema";
import { draftMode } from "next/headers";
type Props = {
  params: Promise<{ slug: string; post: string }>;
  searchParams: Promise<RouteSearchParams>;
};
export async function generateStaticParams() {
  const posts = await getPostPaths();
  return posts.map((post) => ({
    slug: post.author?.node?.slug,
    post: post.slug,
  }));
}

async function getPostData(params: { post: string; slug: string }) {
  const { isEnabled } = await draftMode();
  const { post, slug } = params;

  if (isEnabled) {
    const preview = await getPreviewPost(parseInt(post, 10));
    return preview
      ? { ...preview, type: "preview", author: preview.author?.node }
      : null;
  }

  const data = await getPost(`/${slug}/${post}`);
  return data
    ? { ...data, type: "published", author: data.author?.node }
    : null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const post = await getPostData(params);
  const seo = post && "seo" in post ? post.seo : null;

  return buildMetadata({
    path: `/skribenter/${params.slug}/${params.post}`,
    seo,
    fallback: { title: post?.title ?? "Artikel" },
    type: "article",
    article: {
      publishedTime: seo?.opengraphPublishedTime,
      modifiedTime: seo?.opengraphModifiedTime,
      authors: post?.author?.username
        ? [
            {
              name: post.author.name,
              url: `${process.env.NEXT_PUBLIC_SITE_URL}/skribenter/${post.author.username}`,
            },
          ]
        : undefined,
    },
  });
}

export default async function Articlepost(props: Props) {
  const params = await props.params;
  const post = await getPostData(params);

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  // Not `post.uri`: WordPress still has the old `/<author>/<slug>/` URL, which redirects.
  const path = `/skribenter/${params.slug}/${params.post}`;
  const jsonLd = buildPostArticleSchema(post, `${baseUrl}${path}`, baseUrl);
  const trail = post?.title
    ? articleTrail({
        authorName: post.author?.name,
        authorSlug: params.slug,
        title: post.title,
        path,
      })
    : null;

  return (
    <article className="layout bg-white">
      {jsonLd && <JsonLd json={jsonLd} />}

      <PostTemplate
        post={post}
        breadcrumbs={trail && <GuideBreadcrumbs crumbs={trail} />}
      />
    </article>
  );
}
