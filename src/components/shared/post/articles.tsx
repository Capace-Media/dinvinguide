"use client";

import Banner from "@/components/shared/ads/banner";
import { listAd } from "@/components/shared/ads/list-ad";
import PostCard, { PostCardSkeleton } from "@/components/shared/post/post-card";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { Spinner } from "@/components/ui/spinner";
import { useConnectionList } from "@/hooks/use-connection-list";
import { useDebounceValue } from "@/hooks/use-debounce";
import { useLoadOnScroll } from "@/hooks/use-load-on-scroll";
import type { AdSlots } from "@/lib/api/ads/ad-slots";
import { ARTICLES_PER_PAGE } from "@/lib/api/posts/post-list-constants";
import { articlesQueryOptions } from "@/lib/queries/articles";
import { Fragment, useState } from "react";

const gridClassName =
  "grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

function skeletons(prefix: string) {
  return Array.from({ length: ARTICLES_PER_PAGE }).map((_, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders have no identity
    <PostCardSkeleton key={`${prefix}${i}`} />
  ));
}

type Props = {
  authorName?: string;
  title: string;
  // An ad is shown after each page of articles.
  ads: AdSlots;
};
export default function AllArticles(props: Props) {
  const authorName = props.authorName ?? "";
  const [search, setSearch] = useState("");
  const [debouncedSearch, isSearchPending] = useDebounceValue(search, 400);
  const term = debouncedSearch.trim();

  const {
    pages,
    total,
    error,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useConnectionList(articlesQueryOptions({ search: term, authorName }));

  const loadMoreRef = useLoadOnScroll({
    loadedPages: pages.length,
    hasNextPage,
    isFetchingNextPage,
    hasError: !!error,
    fetchNextPage,
  });

  const isSearching =
    isSearchPending || (isFetching && !isFetchingNextPage && !isLoading);
  // On an author's page the list is always filtered.
  const hasActiveFilters = !!(term || authorName);

  return (
    <section className="m-auto bg-white px-1 md:px-8 lg:px-17 xl:max-w-444.25">
      <div className="mx-3 py-2">
        <div className="md:flex md:items-center md:justify-between">
          <div>
            <h2>{props.title}</h2>
          </div>

          <div className="flex gap-3">
            {search && (
              <Button variant="outline" onClick={() => setSearch("")}>
                Rensa filter
              </Button>
            )}
            <SearchInput
              placeholder="Sök artiklar..."
              value={search}
              onChange={setSearch}
              total={total}
            />
          </div>
        </div>
        <div className="my-3 h-1.25 w-full bg-brand-beige lg:col-span-5"></div>
      </div>

      {error && <p role="alert">Något gick fel. Försök igen om en stund.</p>}

      {!isLoading && hasActiveFilters && (
        <p
          aria-live="polite"
          className="mx-3 mb-2 text-sm text-muted-foreground"
        >
          {isSearching ? (
            "Söker..."
          ) : total === 0 ? (
            <>
              Inga artiklar hittades
              {term && (
                <>
                  {" "}
                  för <strong>&quot;{term}&quot;</strong>
                </>
              )}
              . Prova ett annat sökord.
            </>
          ) : (
            <>
              Visar {total} {total === 1 ? "artikel" : "artiklar"}
              {term && (
                <>
                  {" "}
                  för <strong>&quot;{term}&quot;</strong>
                </>
              )}
            </>
          )}
        </p>
      )}

      <div
        aria-busy={isSearching}
        className={`transition-opacity duration-200 ${isSearching ? "opacity-50" : "opacity-100"}`}
      >
        {isLoading && <ul className={gridClassName}>{skeletons("")}</ul>}
        {pages.map((articles, chunk) => {
          if (articles.length === 0) return null;
          const ad = listAd(props.ads, chunk);
          return (
            <Fragment key={articles[0].id}>
              <ul className={gridClassName}>
                {articles.map((article) => (
                  <PostCard key={article.id} post={article} />
                ))}
              </ul>
              {ad && <Banner ad={ad} nested />}
            </Fragment>
          );
        })}
        {isFetchingNextPage && (
          <ul className={gridClassName}>{skeletons("next-")}</ul>
        )}
      </div>

      {hasNextPage && (
        <div ref={loadMoreRef} className="mt-8 flex justify-center">
          <Button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            variant="outline"
          >
            {isFetchingNextPage ? <Spinner /> : ""}
            Ladda fler artiklar
          </Button>
        </div>
      )}
    </section>
  );
}
