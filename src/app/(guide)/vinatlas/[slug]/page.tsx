import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import GuideBreadcrumbs from "@/components/shared/breadcrumbs/guide-breadcrumbs";
import { guideTrail } from "@/lib/utils/seo/schema/build-breadcrumb-schema";
import PostTemplate from "@/components/shared/post/post-template";
import { getWineAtlasPage } from "@/lib/api/pages/get-pages";
import { notFound } from "next/navigation";
import MorePosts from "@/components/features/vinatlas/more-posts";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    [key: string]: string | string[] | any | undefined | null;
  }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const page = await getWineAtlasPage(`/vinguide/vinatlas/${slug}`);

  return buildMetadata({
    path: `/vinatlas/${slug}`,
    seo: page?.seo,
    fallback: { title: page?.title ?? "Vinatlas" },
  });
}

const SingleWineAtlas = async (props: Props) => {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const data = await getWineAtlasPage(`/vinguide/vinatlas/${params.slug}`);
  if (!data) notFound();
  return (
    <article className="layout bg-white">
      <PostTemplate
        post={data}
        breadcrumbs={
          <GuideBreadcrumbs
            bare
            crumbs={guideTrail("vinatlas", {
              name: data.title ?? params.slug,
              path: `/vinatlas/${params.slug}`,
            })}
          />
        }
      />

      <div>
        <MorePosts
          params={params}
          searchParams={searchParams}
          pageId={data.id}
          title={data.title ?? ""}
        />
      </div>
    </article>
  );
};

export default SingleWineAtlas;
