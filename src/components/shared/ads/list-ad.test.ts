import { describe, expect, it } from "vitest";
import type { Ad, AdSlots } from "@/lib/api/ads/ad-slots";
import { listAd } from "./list-ad";

function ad(id: string): Ad {
  return {
    id,
    title: id,
    link: `https://example.com/${id}`,
    desktop: {
      id: `${id}-image`,
      altText: id,
      mediaItemUrl: `https://example.com/${id}.png`,
      mediaDetails: { width: 980, height: 200 },
    },
    mobile: null,
  };
}

const slots: AdSlots = { top: ad("top"), mid: ad("mid"), bottom: ad("bottom") };

describe("listAd", () => {
  it("shows mid, bottom and top after the first three chunks, then starts over", () => {
    const ids = [0, 1, 2, 3, 4, 5, 6].map((chunk) => listAd(slots, chunk)?.id);
    expect(ids).toEqual([
      "mid",
      "bottom",
      "top",
      "mid",
      "bottom",
      "top",
      "mid",
    ]);
  });

  it("gives null for a slot without an ad, so the chunk has none", () => {
    const withoutBottom: AdSlots = { ...slots, bottom: null };
    expect(listAd(withoutBottom, 1)).toBeNull();
    expect(listAd(withoutBottom, 0)?.id).toBe("mid");
  });
});
