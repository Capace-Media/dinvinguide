import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import GuideBreadcrumbs from "@/components/shared/breadcrumbs/guide-breadcrumbs";
import { guideTrail } from "@/lib/utils/seo/schema/build-breadcrumb-schema";
import PostTemplate from "@/components/shared/post/post-template";
import { getWineAtlasPage } from "@/lib/api/pages/get-pages";

type SingleWineAtlasIdProps = {
  params: Promise<{ slug: string; id: string }>;
};

// Render each page the first time it is visited and cache it (ISR). A page that
// renders on every request streams under the root `loading.tsx` with status 200,
// so `notFound()` could not change the status. See `src/app/[...slug]/page.tsx`.
export async function generateStaticParams() {
  return [];
}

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

export default async function SingleWineAtlasId(props: SingleWineAtlasIdProps) {
  const params = await props.params;
  const data = await getWineAtlasPage(
    `/vinguide/vinatlas/${params.slug}/${params.id}`,
  );
  if (!data) notFound();

  const region = data.parent?.node;

  return (
    <article className="layout bg-white">
      <PostTemplate
        post={data}
        breadcrumbs={
          <GuideBreadcrumbs
            crumbs={guideTrail(
              "vinatlas",
              {
                name: region?.title ?? params.slug,
                path: `/vinatlas/${params.slug}`,
              },
              {
                name: data.title ?? params.id,
                path: `/vinatlas/${params.slug}/${params.id}`,
              },
            )}
          />
        }
      />
    </article>
  );
}
