import { getPlaylist } from "@/lib/api/playlists/get-playlists";
import { notFound } from "next/navigation";
import Newsletter from "@/components/shared/newsletter/newsletter";
import { BannerSkeleton } from "@/components/shared/ads/banner";
import AdTop from "@/components/shared/ads/default/top";
import { Suspense } from "react";
import EpisodeList from "@/components/features/vin-tv/spellista/playlist/episode-list";

type Props = {
  params: Promise<{ slug: string }>;
};

// Render each page the first time it is visited and cache it (ISR). A page that
// renders on every request streams under the root `loading.tsx` with status 200,
// so `notFound()` could not change the status. See `src/app/[...slug]/page.tsx`.
export async function generateStaticParams() {
  return [];
}

export default async function Playlist(props: Props) {
  const params = await props.params;
  const playlist = await getPlaylist(`/spellistor/${params.slug}`);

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
