"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { Fragment, useState } from "react";
import Banner from "@/components/shared/ads/banner";
import { listAd } from "@/components/shared/ads/list-ad";
import {
  ContentCard,
  ContentCardSkeleton,
} from "@/components/shared/content-card";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { Spinner } from "@/components/ui/spinner";
import { useDebounceValue } from "@/hooks/use-debounce";
import { useLoadOnScroll } from "@/hooks/use-load-on-scroll";
import type { AdSlots } from "@/lib/api/ads/ad-slots";
import {
  GUIDES_PER_PAGE,
  type GuideKey,
} from "@/lib/api/guides/guide-list-constants";
import type { GuideListResponse } from "@/app/api/guides/route";
import { type GuideListFetcher, guideListQuery } from "./guide-list-query";

const fetchGuideListPage: GuideListFetcher = async ({
  guide,
  parent,
  after,
  search,
}) => {
  const params = new URLSearchParams({ guide });
  if (parent) params.set("parent", parent);
  if (after) params.set("after", after);
  if (search) params.set("search", search);

  const res = await fetch(`/api/guides?${params.toString()}`);
  if (!res.ok) throw new Error("Kunde inte hämta guiderna");
  return ((await res.json()) as GuideListResponse).guides;
};

export interface GuideListProps {
  guide: GuideKey;
  title: string;
  // Base path the cards link to, without a trailing slash.
  uri: string;
  // DOM id of the list.
  idString: string;
  // The slug of a wine atlas page: lists its child pages, without a search.
  parent?: string;
  // Classes of the section. Use it where the list sits inside a `layout`.
  className?: string;
  // An ad is shown after each page of guides.
  ads: AdSlots;
}

const gridClassName = "grid gap-4 md:grid-cols-2 lg:grid-cols-4";

export default function GuideList({
  guide,
  title,
  uri,
  idString,
  parent,
  className = "layout bg-white",
  ads,
}: GuideListProps) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, isSearchPending] = useDebounceValue(search, 400);
  const term = debouncedSearch.trim();

  const {
    data,
    error,
    isLoading,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery(guideListQuery(guide, term, fetchGuideListPage, parent));

  const pages = data?.pages ?? [];
  const isEmpty = pages.every((page) => page.edges.length === 0);
  // Only the first page, which has no cursor, carries the overall count.
  const total = data?.pages[0]?.pageInfo.total ?? undefined;
  const loadMoreRef = useLoadOnScroll({
    loadedPages: pages.length,
    hasNextPage,
    isFetchingNextPage,
    hasError: !!error,
    fetchNextPage,
  });

  const isSearching =
    isSearchPending || (isFetching && !isFetchingNextPage && !isLoading);

  return (
    <section className={className}>
      <div className="flex items-center justify-between pb-10">
        <h2>{title}</h2>
        {!parent && (
          <SearchInput
            placeholder="Sök..."
            value={search}
            onChange={setSearch}
            total={term ? total : undefined}
          />
        )}
      </div>

      {error && <p role="alert">Något gick fel. Försök igen om en stund.</p>}

      {!isLoading && !error && isEmpty && (
        <p aria-live="polite" className="text-muted-foreground">
          Inga träffar{term ? ` för "${term}"` : ""}.
        </p>
      )}

      <div
        id={idString}
        aria-busy={isSearching}
        className={`transition-opacity duration-200 ${isSearching ? "opacity-50" : "opacity-100"}`}
      >
        {isLoading && (
          <ul className={gridClassName}>
            {Array.from({ length: GUIDES_PER_PAGE }).map((_, i) => (
              <ContentCardSkeleton
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders have no identity
                key={i}
              />
            ))}
          </ul>
        )}
        {pages.map((page, chunk) => {
          if (page.edges.length === 0) return null;
          const ad = listAd(ads, chunk);
          return (
            <Fragment key={page.edges[0].node.id}>
              <ul className={gridClassName}>
                {page.edges.map(({ node }) => (
                  <ContentCard
                    key={node.id}
                    href={`${uri}/${node.slug}`}
                    title={node.title ?? ""}
                    image={node.featuredImage?.node}
                  />
                ))}
              </ul>
              {ad && <Banner ad={ad} nested />}
            </Fragment>
          );
        })}
        {isFetchingNextPage && (
          <ul className={gridClassName}>
            {Array.from({ length: GUIDES_PER_PAGE }).map((_, i) => (
              <ContentCardSkeleton
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders have no identity
                key={`next-${i}`}
              />
            ))}
          </ul>
        )}
      </div>

      {hasNextPage && (
        <div ref={loadMoreRef} className="flex justify-center py-10">
          <Button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            variant="outline"
          >
            {isFetchingNextPage ? <Spinner /> : ""}
            Ladda fler
          </Button>
        </div>
      )}
    </section>
  );
}
