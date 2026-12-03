import { getDrinkTip } from "@/lib/api/drink-tips/get-drink-tips";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";
import { notFound } from "next/navigation";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import DlTop from "@/components/shared/ads/dl/top";
import DlMid from "@/components/shared/ads/dl/mid";
import { Suspense } from "react";
import Line from "@/components/shared/line";
import DrinkTipDetails from "@/components/features/dryckestips/drink-tip/drink-tip-details";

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
  const params = await props.params;
  const page = await getDrinkTip(`/dryckestips/${params.slug}`);

  return buildMetadata({
    path: `/dryckestips/${params.slug}`,
    seo: page?.seo,
    fallback: { title: page?.title ?? "Dryckestips" },
  });
}

export default async function DrinkTipsPage(props: Props) {
  const params = await props.params;
  const drinkTip = await getDrinkTip(`/dryckestips/${params.slug}`);

  if (!drinkTip) {
    notFound();
  }

  return (
    <>
      <div className="layout bg-white pt-10">
        <Line />
      </div>
      <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
        <DlTop />
      </Suspense>
      <DrinkTipDetails drinkTip={drinkTip} />
      <Suspense fallback={<BannerSkeleton tone="bg-brand-dl" />}>
        <DlMid />
      </Suspense>
      <Newsletter />
    </>
  );
}
