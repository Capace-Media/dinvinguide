import PostTemplate from "@/components/shared/post/post-template";
import { getPage } from "@/lib/api/pages/get-pages";
import { isWordPressInternalPath } from "@/lib/utils/wp-paths";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ slug: string[] }>;
};

// Render each page the first time it is visited and cache it (ISR) instead of
// on every request. A page that renders on every request streams under the
// root `loading.tsx` with status 200, so `notFound()` could not change the
// status and an address that does not exist answered 200. A cached render
// finishes before the response starts, so `notFound()` answers 404.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  if (isWordPressInternalPath(params?.slug ?? [])) {
    notFound();
  }
  const uriString = params?.slug?.join("/");
  const post = await getPage(`/${uriString}`);

  const authorNode = post?.author?.node;

  return buildMetadata({
    path: `/${uriString}`,
    seo: post?.seo,
    fallback: { title: post?.title ?? "DinVinguide.se" },
    article: authorNode?.slug
      ? {
          authors: [
            {
              name: authorNode.name,
              url: `${process.env.NEXT_PUBLIC_SITE_URL}/skribenter/${authorNode.slug}`,
            },
          ],
        }
      : undefined,
  });
}

export default async function AllPages(props: Props) {
  const params = await props.params;
  const uri = params?.slug?.join("/");

  if (uri.startsWith("topplistor")) {
    return notFound(); // Return 404 if the route starts with 'topplistor'
  }

  if (isWordPressInternalPath(params?.slug ?? [])) {
    return notFound();
  }

  const data = await getPage(`/${uri}`);

  if (!data) {
    return notFound();
  }
  return (
    <div className="layout bg-white">
      <PostTemplate post={data} />
    </div>
  );
}
