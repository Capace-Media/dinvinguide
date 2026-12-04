"use client";

import PostCard, { PostCardSkeleton } from "@/components/shared/post/post-card";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { Spinner } from "@/components/ui/spinner";
import { useConnectionList } from "@/hooks/use-connection-list";
import { useDebounceValue } from "@/hooks/use-debounce";
import {
  ARTICLES_PER_PAGE,
  articlesQueryOptions,
} from "@/lib/queries/articles";
import { useState } from "react";

function skeletons(prefix: string) {
  return Array.from({ length: ARTICLES_PER_PAGE }).map((_, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders have no identity
    <PostCardSkeleton key={`${prefix}${i}`} />
  ));
}

type Props = {
  authorName?: string;
  title: string;
};
export default function AllArticles(props: Props) {
  const authorName = props.authorName ?? "";
  const [search, setSearch] = useState("");
  const [debouncedSearch, isSearchPending] = useDebounceValue(search, 400);
  const term = debouncedSearch.trim();

  const {
    items: articles,
    total,
    error,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useConnectionList(articlesQueryOptions({ search: term, authorName }));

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

      <ul
        aria-busy={isSearching}
        className={`grid grid-cols-1 gap-2 transition-opacity duration-200 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${isSearching ? "opacity-50" : "opacity-100"}`}
      >
        {isLoading && skeletons("")}
        {articles.map((article) => (
          <PostCard key={article.id} post={article} />
        ))}
        {isFetchingNextPage && skeletons("next-")}
      </ul>

      {hasNextPage && (
        <div className="mt-8 flex justify-center">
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
