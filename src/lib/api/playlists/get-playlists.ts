import "server-only";
import { wpQuery } from "@/lib/wp/client";
import { PlaylistQuery } from "./queries";

// A Vin-TV playlist with its episodes, plus the Vin-TV settings (billboard
// etc.) from the options page. Looked up by slug: WordPress finds no playlist
// term by its URI.
export async function getPlaylist(slug: string) {
  const data = await wpQuery(PlaylistQuery, { slug });
  if (!data?.playlist) return null;

  return {
    video: data.playlist,
    setting: data.acfOptionsInstallningarTv,
  };
}
