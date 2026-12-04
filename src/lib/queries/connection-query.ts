import { infiniteQueryOptions, keepPreviousData } from "@tanstack/react-query";

// The shape of a page from a WordPress list (a GraphQL connection): the items
// as `edges[].node` and a cursor in `pageInfo`. Articles, guides, recipes and
// drinks all come back like this.
export type Connection<TNode = unknown> = {
  edges: readonly { node: TNode }[];
  pageInfo?: {
    hasNextPage: boolean;
    endCursor?: string | null;
    total?: number | null;
  } | null;
};

// What narrows a list, for example `{ search: "champagne" }`. Empty values are
// left out, so `{}` and `{ search: "" }` are the same list.
export type ListFilters = Readonly<Record<string, string | undefined>>;

type PageRequest = { after?: string; filters: ListFilters };

// The query options for a cursor-paged WordPress list. A resource only says
// what it is called, which public route it reads from and how big a page is
// (see `articlesQueryOptions`). The same options are used by
// `useConnectionList` in the client and for the server prefetch, so both agree
// on the key and the paging rule.
export function connectionQueryOptions<TPage extends Connection>({
  name,
  endpoint,
  responseKey,
  pageSize,
  filters = {},
  fetchPage,
}: {
  // The root of the cache key, for example "articles". Invalidate a whole
  // resource with `invalidateQueries({ queryKey: [name] })`.
  name: string;
  // The public read route the browser calls, for example "/api/posts".
  endpoint: string;
  // Where the page is in the route's JSON, for example "posts".
  responseKey: string;
  pageSize: number;
  filters?: ListFilters;
  // For the server prefetch: read WordPress directly instead of calling the
  // route.
  fetchPage?: (request: PageRequest) => Promise<TPage>;
}) {
  const active = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value),
  );

  async function fetchFromRoute(
    after: string | undefined,
    signal: AbortSignal,
  ) {
    const params = new URLSearchParams({ first: String(pageSize), ...active });
    if (after) params.set("after", after);

    const res = await fetch(`${endpoint}?${params.toString()}`, { signal });
    if (!res.ok) throw new Error("Kunde inte hämta listan");
    const body = (await res.json()) as Record<string, TPage>;
    return body[responseKey];
  }

  return infiniteQueryOptions({
    queryKey: [name, active] as readonly unknown[],
    queryFn: ({ pageParam, signal }) =>
      fetchPage
        ? fetchPage({ after: pageParam || undefined, filters: active })
        : fetchFromRoute(pageParam || undefined, signal),
    initialPageParam: "",
    getNextPageParam: (lastPage: TPage) =>
      lastPage.pageInfo?.hasNextPage
        ? (lastPage.pageInfo.endCursor ?? undefined)
        : undefined,
    // While a new search loads, the previous list stays on screen.
    placeholderData: keepPreviousData,
    // The first page comes from a cached page (ISR), so it is older than any
    // short `staleTime` and would be fetched again on every visit. An open tab
    // does not refetch its pages when it gets focus either, which for a list
    // with several pages would be one request per page. A visitor sees newer
    // items when the page is loaded again, and a new search is a new key.
    staleTime: Infinity,
  });
}
