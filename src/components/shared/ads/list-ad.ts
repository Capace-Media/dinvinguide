import type { Ad, AdSlots } from "@/lib/api/ads/ad-slots";

// The ad after a chunk of a list: mid after the first chunk, then bottom, then
// top, then round again. The top ad is also shown above the list, so the cycle
// does not start with it.
export function listAd(ads: AdSlots, chunk: number): Ad | null {
  const cycle = [ads.mid, ads.bottom, ads.top];
  return cycle[chunk % cycle.length];
}
