"use client";

import {
  type InfiniteData,
  type UseInfiniteQueryOptions,
  useInfiniteQuery,
} from "@tanstack/react-query";
import type { Connection } from "@/lib/queries/connection-query";

type NodeOf<TPage extends Connection> = TPage["edges"][number]["node"];

function selectItems<TPage extends Connection>(data: InfiniteData<TPage>) {
  return {
    // The items of each loaded page, so a list can put something between pages.
    pages: data.pages.map((page) =>
      page.edges.map(
        (edge: TPage["edges"][number]): NodeOf<TPage> => edge.node,
      ),
    ),
    // Only the first page carries the count of the whole list.
    total: data.pages[0]?.pageInfo?.total ?? undefined,
  };
}

// A cursor-paged list from WordPress: the items of each loaded page, and what
// is needed to load more. Pass the options of a resource, for example
// `useConnectionList(articlesQueryOptions({ search }))`. Lists with the same
// options share their cache, and with the server prefetch.
export function useConnectionList<TPage extends Connection>(
  options: UseInfiniteQueryOptions<
    TPage,
    Error,
    InfiniteData<TPage>,
    readonly unknown[],
    string
  >,
) {
  const query = useInfiniteQuery({
    ...options,
    select: selectItems<TPage>,
  });

  return {
    pages: query.data?.pages ?? [],
    total: query.data?.total,
    error: query.error,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isFetchingNextPage: query.isFetchingNextPage,
    // The previous list is kept while a new search loads. Its cursor belongs to
    // the old search, so there is nothing to load more of yet.
    hasNextPage: query.hasNextPage && !query.isPlaceholderData,
    fetchNextPage: query.fetchNextPage,
  };
}
