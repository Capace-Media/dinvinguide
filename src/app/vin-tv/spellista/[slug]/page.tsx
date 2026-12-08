import { getPlaylist } from "@/lib/api/playlists/get-playlists";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import { Suspense } from "react";
import EpisodeList from "@/components/features/vin-tv/spellista/playlist/episode-list";
import { buildMetadata } from "@/lib/utils/seo/build-metadata";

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
  const playlist = await getPlaylist(slug);

  return buildMetadata({
    path: `/vin-tv/spellista/${slug}`,
    fallback: { title: playlist?.video.name ?? "Vin-TV" },
  });
}

export default async function Playlist(props: Props) {
  const params = await props.params;
  const playlist = await getPlaylist(params.slug);

  if (!playlist) {
    notFound();
  }

  return (
    <>
      <Suspense fallback={<BannerSkeleton />}>
        <AdTop />
      </Suspense>
      <div className="layout bg-white">
        <EpisodeList playlist={playlist.video} />
      </div>
      <Newsletter />
    </>
  );
}
