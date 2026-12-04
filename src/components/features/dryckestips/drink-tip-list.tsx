"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useState } from "react";
import Banner from "@/components/shared/ads/banner";
import { listAd } from "@/components/shared/ads/list-ad";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useConnectionList } from "@/hooks/use-connection-list";
import { useDebounceValue } from "@/hooks/use-debounce";
import { useLoadOnScroll } from "@/hooks/use-load-on-scroll";
import type { AdSlots } from "@/lib/api/ads/ad-slots";
import { DRINK_TIPS_PER_PAGE } from "@/lib/api/drink-tips/drink-tip-list-constants";
import { drinkTipsQueryOptions } from "@/lib/queries/drink-tips";

const gridClassName = "grid gap-[4.3rem] md:grid-cols-2 lg:grid-cols-4";

type Props = {
  // An ad is shown after each page of drink tips.
  ads: AdSlots;
};

function DrinkTipSkeleton() {
  return (
    <li className="flex">
      <Skeleton className="h-37.5 min-w-25" />
      <div className="flex w-full flex-col justify-center gap-2 p-4">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </li>
  );
}

export default function DrinkTipList({ ads }: Props) {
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
  } = useConnectionList(drinkTipsQueryOptions({ search: term }));

  const loadMoreRef = useLoadOnScroll({
    loadedPages: pages.length,
    hasNextPage,
    isFetchingNextPage,
    hasError: !!error,
    fetchNextPage,
  });

  const isSearching =
    isSearchPending || (isFetching && !isFetchingNextPage && !isLoading);
  const isEmpty = !isLoading && !error && total === 0;

  return (
    <section className="layout bg-white">
      <div className="md:flex md:items-center md:justify-between">
        <h1 className="uppercase">Exklusiva dryckestips</h1>
        <div className="flex gap-3 max-md:pt-4">
          {search && (
            <Button variant="outline" onClick={() => setSearch("")}>
              Rensa filter
            </Button>
          )}
          <SearchInput
            placeholder="Sök dryckestips..."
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
                Inga dryckestips hittades för{" "}
                <strong>&quot;{term}&quot;</strong>. Prova ett annat sökord.
              </>
            ) : (
              "Inga dryckestips hittades..."
            )
          ) : (
            <>
              Visar {total} dryckestips för <strong>&quot;{term}&quot;</strong>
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
            {Array.from({ length: DRINK_TIPS_PER_PAGE }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders have no identity
              <DrinkTipSkeleton key={i} />
            ))}
          </ul>
        )}
        {pages.map((tips, chunk) => {
          if (tips.length === 0) return null;
          const ad = listAd(ads, chunk);
          return (
            <Fragment key={tips[0].id}>
              <ul className={`${gridClassName} pb-10`}>
                {tips.map((tip) => {
                  const acf = tip.acf_dryckestips;
                  const image = tip.featuredImage?.node;
                  return (
                    <li key={tip.id} className="group">
                      <Link
                        href={`/dryckestips/${tip.slug}`}
                        className="flex"
                        aria-label={`läs mer om ${tip.title}`}
                      >
                        <div className="relative h-37.5 min-w-25 lg:group-hover:animate-shake">
                          {image?.mediaItemUrl && (
                            <Image
                              src={image.mediaItemUrl}
                              alt={image.altText || `bild på ${tip.title}`}
                              fill
                              style={{ objectFit: "contain" }}
                              sizes="(min-width: 1200px) 300px, (min-width: 768px) 384px, 100vw"
                            />
                          )}
                        </div>
                        <div className="flex w-full flex-col justify-center gap-2 p-4">
                          <h2 className="text-[17px] lg:group-hover:underline">
                            {tip.title}
                          </h2>

                          {acf?.betyget && (
                            <p className="text-[12px]">{acf.betyget}/100</p>
                          )}

                          <p className="flex text-[14px]">
                            {acf?.dryckestyper} - {acf?.forpackningar}
                          </p>

                          {acf?.pris && (
                            <p className="flex items-center gap-3 text-[14px]">
                              {acf.pris.includes("kr") ||
                              acf.pris.includes("euro") ? (
                                <span>{acf.pris}</span>
                              ) : (
                                <span>{acf.pris}kr</span>
                              )}
                            </p>
                          )}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {ad && <Banner ad={ad} nested />}
            </Fragment>
          );
        })}
        {isFetchingNextPage && (
          <ul className={gridClassName}>
            {Array.from({ length: DRINK_TIPS_PER_PAGE }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders have no identity
              <DrinkTipSkeleton key={`next-${i}`} />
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
