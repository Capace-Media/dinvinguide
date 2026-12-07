import { beforeEach, describe, expect, it, vi } from "vitest";

const wpQuery = vi.hoisted(() => vi.fn());
vi.mock("@/lib/wp/client", () => ({ wpQuery }));

import { PlaylistQuery } from "./queries";
import { getPlaylist } from "./get-playlists";

describe("getPlaylist", () => {
  beforeEach(() => wpQuery.mockReset());

  // WordPress finds no playlist term by URI, so every playlist page was a 404.
  it("looks the playlist up by its slug", async () => {
    wpQuery.mockResolvedValue({ playlist: null });

    await getPlaylist("allt-om-champagne");

    expect(PlaylistQuery.toString()).toContain("idType: SLUG");
    expect(wpQuery.mock.calls[0][1]).toEqual({ slug: "allt-om-champagne" });
  });

  it("returns null when there is no such playlist", async () => {
    wpQuery.mockResolvedValue({ playlist: null });

    expect(await getPlaylist("finns-inte")).toBeNull();
  });
});
