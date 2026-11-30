import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import GuideBreadcrumbs from "@/components/shared/breadcrumbs/guide-breadcrumbs";
import { guideTrail } from "@/lib/utils/seo/schema/build-breadcrumb-schema";
import PostTemplate from "@/components/shared/post/post-template";
import { getWineAtlasPage } from "@/lib/api/pages/get-pages";

type SingleWineAtlasIdProps = {
  params: Promise<{ slug: string; id: string }>;
  searchParams: Promise<{
    [key: string]: string | string[] | any | undefined | null;
  }>;
};

export async function generateMetadata(
  props: SingleWineAtlasIdProps,
): Promise<Metadata> {
  const { slug, id } = await props.params;
  const page = await getWineAtlasPage(`/vinguide/vinatlas/${slug}/${id}`);

  return buildMetadata({
    path: `/vinatlas/${slug}/${id}`,
    seo: page?.seo,
    fallback: { title: page?.title ?? "Vinatlas" },
  });
}

const SingleWineAtlasId = async (props: SingleWineAtlasIdProps) => {
  const params = await props.params;
  const data = await getWineAtlasPage(
    `/vinguide/vinatlas/${params.slug}/${params.id}`,
  );

  const region = data?.parent?.node;

  return (
    <article className="layout bg-white">
      <PostTemplate
        post={data}
        breadcrumbs={
          <GuideBreadcrumbs
            bare
            crumbs={guideTrail(
              "vinatlas",
              {
                name: region?.title ?? params.slug,
                path: `/vinatlas/${params.slug}`,
              },
              {
                name: data?.title ?? params.id,
                path: `/vinatlas/${params.slug}/${params.id}`,
              },
            )}
          />
        }
      />
    </article>
  );
};

export default SingleWineAtlasId;
