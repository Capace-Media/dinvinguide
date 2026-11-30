import GuideBreadcrumbs from "@/components/shared/breadcrumbs/guide-breadcrumbs";
import { guideTrail } from "@/lib/utils/seo/schema/build-breadcrumb-schema";
import { getGrape, getGrapeSlugs } from "@/lib/api/grapes/get-grapes";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import Newsletter from "@/components/shared/newsletter/newsletter";
import ExploreGuides from "@/components/shared/explore-guides";
import PageHero from "@/components/shared/heroes/page-hero";
import { guideLinks } from "@/components/shared/heroes/guide-links";
import handleParse from "@/lib/utils/handle-parse";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  const slugs = await getGrapeSlugs();
  return slugs.map((slug) => ({ slug }));
}

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const page = await getGrape(params.slug);

  return buildMetadata({
    path: `/druvor/${params.slug}`,
    seo: page?.seo,
    fallback: { title: page?.title ?? "Druvor" },
  });
}

const Grapes = async (props: Props) => {
  const params = await props.params;
  const grape = await getGrape(params.slug);

  if (!grape) {
    notFound();
  }

  return (
    <>
      <PageHero
        breadcrumbs={
          <GuideBreadcrumbs
            crumbs={guideTrail("druvor", {
              name: grape.title ?? params.slug,
              path: `/druvor/${params.slug}`,
            })}
          />
        }
        page={grape}
        links={guideLinks}
        guide="Druvguiden"
      />
      <article className="layout bg-white py-10 lg:grid lg:grid-cols-2">
        <div>{handleParse(grape.acf_grape?.text ?? "")}</div>
        <div></div>
      </article>
      <ExploreGuides />
      <Newsletter />
    </>
  );
};

export default Grapes;
