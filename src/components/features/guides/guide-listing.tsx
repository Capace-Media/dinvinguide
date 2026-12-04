import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getDefaultAds } from "@/lib/api/ads/get-ads";
import { getGuideList } from "@/lib/api/guides/get-guide-list";
import { getQueryClient } from "@/lib/get-query-client";
import GuideList, { type GuideListProps } from "./guide-list";
import { guideListQuery } from "./guide-list-query";

// Prefetches the first page on the server so the list is in the HTML, then
// hands over to the client list for "Ladda fler" and search.
export default async function GuideListing(props: Omit<GuideListProps, "ads">) {
  const queryClient = getQueryClient();
  const query = guideListQuery(
    props.guide,
    "",
    async ({ guide, parent, after, search }) => {
      const page = await getGuideList({
        guide,
        parent,
        after,
        search: search || undefined,
      });
      if (!page) throw new Error("Kunde inte hämta guiderna");
      return page;
    },
    props.parent,
  );
  const [ads] = await Promise.all([
    getDefaultAds(),
    queryClient.prefetchInfiniteQuery(query),
  ]);

  // A page without child pages shows no list at all.
  if (
    props.parent &&
    !queryClient.getQueryData(query.queryKey)?.pages[0]?.edges.length
  ) {
    return null;
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <GuideList {...props} ads={ads} />
    </HydrationBoundary>
  );
}
