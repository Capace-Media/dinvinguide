import "server-only";
import { wpQuery } from "@/lib/wp/client";
import type { TypedDocumentString } from "@/lib/wp/gql/graphql";
import {
  WINE_ATLAS_PAGE_ID,
  WINE_SCHOOL_PAGE_ID,
} from "@/lib/api/guides/get-guides";
import {
  DrinkSitemapQuery,
  DrinkTipSitemapQuery,
  GrapeSitemapQuery,
  PlaylistSitemapQuery,
  PostSitemapQuery,
  RecipeSitemapQuery,
  SupplierSitemapQuery,
  WineAtlasSitemapQuery,
  WineSchoolSitemapQuery,
  WordSitemapQuery,
} from "./queries";

export async function getGrapeSitemap() {
  const data = await wpQuery(GrapeSitemapQuery);
  return data?.grapes?.nodes ?? [];
}

export function getDrinkSitemap() {
  return fetchAllPages(DrinkSitemapQuery, (data) => data.drinks);
}

export function getDrinkTipSitemap() {
  return fetchAllPages(DrinkTipSitemapQuery, (data) => data.drinktips);
}

export function getWordSitemap() {
  return fetchAllPages(WordSitemapQuery, (data) => data.glossaries);
}

export function getPostSitemap() {
  return fetchAllPages(PostSitemapQuery, (data) => data.posts);
}

export async function getPlaylistSitemap() {
  const data = await wpQuery(PlaylistSitemapQuery);
  return data?.playlists?.nodes ?? [];
}

export async function getWineAtlasSitemap() {
  const data = await wpQuery(WineAtlasSitemapQuery, {
    parent: WINE_ATLAS_PAGE_ID,
  });
  return data?.pages?.nodes ?? [];
}

export async function getWineSchoolSitemap() {
  const data = await wpQuery(WineSchoolSitemapQuery, {
    parent: WINE_SCHOOL_PAGE_ID,
  });
  return data?.pages?.nodes ?? [];
}

interface SitemapConnection<TNode> {
  readonly pageInfo: {
    readonly hasNextPage: boolean;
    readonly endCursor: string | null;
  };
  readonly nodes: readonly TNode[];
}

interface PageVariables {
  first: number;
  after?: string | null;
}

// Pages through a whole WordPress connection so a sitemap isn't truncated as
// the content grows. WordPress answers 500 on drink pages of 500, so pages
// hold 250. `MAX_PAGES` guards against an endless loop and stops at 50,000
// URLs, the most one sitemap may hold. When WordPress fails midway, the pages
// already read are kept.
async function fetchAllPages<TResult, TNode>(
  query: TypedDocumentString<TResult, PageVariables>,
  selectConnection: (data: TResult) => SitemapConnection<TNode> | null,
): Promise<TNode[]> {
  const PAGE_SIZE = 250;
  const MAX_PAGES = 200;
  const nodes: TNode[] = [];
  let after: string | null = null;

  for (let page = 0; page < MAX_PAGES; page++) {
    const data: TResult | null = await wpQuery(query, {
      first: PAGE_SIZE,
      after,
    });
    const connection: SitemapConnection<TNode> | null = data
      ? selectConnection(data)
      : null;
    if (!connection) break;

    nodes.push(...connection.nodes);

    if (!connection.pageInfo.hasNextPage || !connection.pageInfo.endCursor) {
      break;
    }
    after = connection.pageInfo.endCursor;
  }

  return nodes;
}

export function getRecipeSitemap() {
  return fetchAllPages(RecipeSitemapQuery, (data) => data.recipes);
}

export function getSupplierSitemap() {
  return fetchAllPages(SupplierSitemapQuery, (data) => data.suppliers);
}
