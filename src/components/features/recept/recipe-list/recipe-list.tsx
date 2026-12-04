"use client";

import { Fragment, type ReactNode, useState } from "react";
import Banner from "@/components/shared/ads/banner";
import { listAd } from "@/components/shared/ads/list-ad";
import {
  ContentCard,
  ContentCardSkeleton,
} from "@/components/shared/content-card";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { Spinner } from "@/components/ui/spinner";
import { useConnectionList } from "@/hooks/use-connection-list";
import { useDebounceValue } from "@/hooks/use-debounce";
import { useLoadOnScroll } from "@/hooks/use-load-on-scroll";
import type { AdSlots } from "@/lib/api/ads/ad-slots";
import {
  RECIPES_PER_PAGE,
  type RecipeMainCategory,
} from "@/lib/api/recipes/recipe-list-constants";
import { recipesQueryOptions } from "@/lib/queries/recipes";

const gridClassName = "grid gap-4 md:grid-cols-2 lg:grid-cols-4";

type Props = {
  // The page heading (eyebrow and `h1`). The page decides how it looks.
  heading: ReactNode;
  // Which recipes: all of them (no filters), a category or a chef.
  category?: string;
  main?: RecipeMainCategory;
  chef?: string;
  // An ad is shown after each page of recipes.
  ads: AdSlots;
};

export default function RecipeList({
  heading,
  category,
  main,
  chef,
  ads,
}: Props) {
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
  } = useConnectionList(
    recipesQueryOptions({ category, main, chef, search: term }),
  );

  const loadMoreRef = useLoadOnScroll({
    loadedPages: pages.length,
    hasNextPage,
    isFetchingNextPage,
    hasError: !!error,
    fetchNextPage,
  });

  // A new search is on its way or loading; the previous list stays on screen.
  const isSearching =
    isSearchPending || (isFetching && !isFetchingNextPage && !isLoading);
  const isEmpty = !isLoading && !error && total === 0;

  return (
    <section className="layout bg-white">
      <div className="md:flex md:items-center md:justify-between">
        <div>{heading}</div>
        <div className="flex gap-3 max-md:pt-4">
          {search && (
            <Button variant="outline" onClick={() => setSearch("")}>
              Rensa filter
            </Button>
          )}
          <SearchInput
            placeholder="Sök recept..."
            value={search}
            onChange={setSearch}
            total={total}
          />
        </div>
      </div>
      <div className="my-3 h-1.25 w-full bg-brand-beige"></div>

      {error && <p role="alert">Något gick fel. Försök igen om en stund.</p>}

      {!isLoading && !error && (term || isEmpty) && (
        <p aria-live="polite" className="pb-4 text-sm text-muted-foreground">
          {isSearching ? (
            "Söker..."
          ) : isEmpty ? (
            term ? (
              <>
                Inga recept hittades för <strong>&quot;{term}&quot;</strong>.
                Prova ett annat sökord.
              </>
            ) : (
              "Inga recept hittades..."
            )
          ) : (
            <>
              Visar {total} recept för <strong>&quot;{term}&quot;</strong>
            </>
          )}
        </p>
      )}

      <div
        aria-busy={isSearching}
        className={`transition-opacity duration-200 ${isSearching ? "opacity-50" : "opacity-100"}`}
      >
        {isLoading && (
          <ul className={gridClassName}>
            {Array.from({ length: RECIPES_PER_PAGE }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders have no identity
              <ContentCardSkeleton key={i} />
            ))}
          </ul>
        )}
        {pages.map((recipes, chunk) => {
          if (recipes.length === 0) return null;
          const ad = listAd(ads, chunk);
          return (
            <Fragment key={recipes[0].id}>
              <ul className={gridClassName}>
                {recipes.map((recipe) => (
                  <ContentCard
                    key={recipe.id}
                    href={`/recept/${recipe.slug}`}
                    title={recipe.title ?? ""}
                    label={
                      recipe.acf_recipe?.skrivetAv?.[0]?.name ?? "DinVinguide"
                    }
                    image={recipe.featuredImage?.node}
                    headingLevel="h2"
                  />
                ))}
              </ul>
              {ad && <Banner ad={ad} nested />}
            </Fragment>
          );
        })}
        {isFetchingNextPage && (
          <ul className={gridClassName}>
            {Array.from({ length: RECIPES_PER_PAGE }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders have no identity
              <ContentCardSkeleton key={`next-${i}`} />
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
