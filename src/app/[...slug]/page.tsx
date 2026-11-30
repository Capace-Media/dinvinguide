import PostTemplate from "@/components/shared/post/post-template";
import { getPage } from "@/lib/api/pages/get-pages";
import { isWordPressInternalPath } from "@/lib/utils/wp-paths";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import { notFound } from "next/navigation";

type Props = {
  searchParams: Promise<{
    [key: string]: string | string[] | any | undefined | null;
  }>;
  params: Promise<{ slug: string[] }>;
};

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

const AllPages = async (props: Props) => {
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
};

export default AllPages;
