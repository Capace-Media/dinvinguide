import RecipeCategoryTemplate from "@/components/features/recept/category/recipe-category-template";
import { getPage } from "@/lib/api/pages/get-pages";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import type { RouteSearchParams } from "@/lib/utils/pagination-search-params";

type Props = {
  searchParams: Promise<RouteSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("/recept/drycker");

  return buildMetadata({
    path: "/recept/drycker",
    seo: page?.seo,
    fallback: { title: "Drycker till recept" },
  });
}

const Drycker = async (props: Props) => {
  const searchParams = await props.searchParams;
  const params = { slug: "drycker" };
  return <RecipeCategoryTemplate searchParams={searchParams} params={params} />;
};

export default Drycker;
