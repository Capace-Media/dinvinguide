import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import GuideBreadcrumbs from "@/components/shared/breadcrumbs/guide-breadcrumbs";
import { guideTrail } from "@/lib/utils/seo/schema/build-breadcrumb-schema";
import PostTemplate from "@/components/shared/post/post-template";
import { getWineAtlasPage } from "@/lib/api/pages/get-pages";
import { notFound } from "next/navigation";
import GuideListing from "@/components/features/guides/guide-listing";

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
  const page = await getWineAtlasPage(`/vinguide/vinatlas/${slug}`);

  return buildMetadata({
    path: `/vinatlas/${slug}`,
    seo: page?.seo,
    fallback: { title: page?.title ?? "Vinatlas" },
  });
}

export default async function SingleWineAtlas(props: Props) {
  const params = await props.params;
  const data = await getWineAtlasPage(`/vinguide/vinatlas/${params.slug}`);
  if (!data) notFound();
  return (
    <article className="layout bg-white">
      <PostTemplate
        post={data}
        breadcrumbs={
          <GuideBreadcrumbs
            crumbs={guideTrail("vinatlas", {
              name: data.title ?? params.slug,
              path: `/vinatlas/${params.slug}`,
            })}
          />
        }
      />

      <div>
        <GuideListing
          guide="atlas"
          parent={params.slug}
          title={`Läs mer om ${data.title ?? ""}`}
          uri={`/vinatlas/${params.slug}`}
          idString="wineAtlas"
          className="pb-10"
        />
      </div>
    </article>
  );
}
