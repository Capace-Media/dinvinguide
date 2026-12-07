"use client";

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
import { useConnectionList } from "@/hooks/use-connection-list";
import { useDebounceValue } from "@/hooks/use-debounce";
import { useLoadOnScroll } from "@/hooks/use-load-on-scroll";
import type { AdSlots } from "@/lib/api/ads/ad-slots";
import { SUPPLIERS_PER_PAGE } from "@/lib/api/suppliers/supplier-list-constants";
import { suppliersQueryOptions } from "@/lib/queries/suppliers";

const gridClassName = "grid gap-4 md:grid-cols-2 lg:grid-cols-4";

type Props = {
  // An ad is shown after each page of suppliers.
  ads: AdSlots;
};

export default function SuppliersList({ ads }: Props) {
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
  } = useConnectionList(suppliersQueryOptions({ search: term }));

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
        <h2>Utforska våra importörer</h2>
        <div className="flex gap-3 max-md:pt-4">
          {search && (
            <Button variant="outline" onClick={() => setSearch("")}>
              Rensa filter
            </Button>
          )}
          <SearchInput
            placeholder="Sök importörer..."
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
                Inga importörer hittades för <strong>&quot;{term}&quot;</strong>
                . Prova ett annat sökord.
              </>
            ) : (
              "Inga importörer hittades..."
            )
          ) : (
            <>
              Visar {total} importörer för <strong>&quot;{term}&quot;</strong>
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
            {Array.from({ length: SUPPLIERS_PER_PAGE }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders have no identity
              <ContentCardSkeleton key={i} />
            ))}
          </ul>
        )}
        {pages.map((suppliers, chunk) => {
          if (suppliers.length === 0) return null;
          const ad = listAd(ads, chunk);
          return (
            <Fragment key={suppliers[0].id}>
              <ul className={gridClassName}>
                {suppliers.map((supplier) => (
                  <ContentCard
                    key={supplier.id}
                    href={`/importorer/${supplier.slug}`}
                    title={supplier.title ?? ""}
                    image={supplier.featuredImage?.node}
                  />
                ))}
              </ul>
              {ad && <Banner ad={ad} nested />}
            </Fragment>
          );
        })}
        {isFetchingNextPage && (
          <ul className={gridClassName}>
            {Array.from({ length: SUPPLIERS_PER_PAGE }).map((_, i) => (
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
