"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useState } from "react";
import Banner from "@/components/shared/ads/banner";
import { listAd } from "@/components/shared/ads/list-ad";
import { GuideCardSkeleton } from "@/components/shared/pagination/guide-pagination";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { Spinner } from "@/components/ui/spinner";
import { useConnectionList } from "@/hooks/use-connection-list";
import { useDebounceValue } from "@/hooks/use-debounce";
import { useLoadOnScroll } from "@/hooks/use-load-on-scroll";
import type { AdSlots } from "@/lib/api/ads/ad-slots";
import {
  GRAPES_PER_PAGE,
  type GrapeType,
} from "@/lib/api/grapes/grape-list-constants";
import { grapesQueryOptions } from "@/lib/queries/grapes";
import GrapeFilter from "./grape-filter";

const gridClassName = "grid gap-4 md:grid-cols-2 lg:grid-cols-4";

// An ad is shown after each page of grapes.
export default function GrapeList({ ads }: { ads: AdSlots }) {
  const [type, setType] = useState<GrapeType | undefined>();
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
  } = useConnectionList(grapesQueryOptions({ type, search: term }));

  const loadMoreRef = useLoadOnScroll({
    loadedPages: pages.length,
    hasNextPage,
    isFetchingNextPage,
    hasError: !!error,
    fetchNextPage,
  });

  // A new search or grape type is on its way or loading; the previous list
  // stays on screen.
  const isChanging =
    isSearchPending || (isFetching && !isFetchingNextPage && !isLoading);

  return (
    <section className="layout bg-white">
      <div className="pb-4 md:flex md:items-center md:justify-between">
        <h2>Utforska druvor från hela världen</h2>
        <div className="flex gap-3 max-md:pt-4">
          {(search || type) && (
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setType(undefined);
              }}
            >
              Rensa filter
            </Button>
          )}
          <SearchInput
            placeholder="Sök druvor..."
            value={search}
            onChange={setSearch}
            total={total}
          />
        </div>
      </div>
      <div className="pb-4">
        <GrapeFilter value={type} onChange={setType} />
      </div>

      {error && <p role="alert">Något gick fel. Försök igen om en stund.</p>}

      {!isLoading && !error && (term || type) && (
        <p aria-live="polite" className="pb-6 text-sm text-muted-foreground">
          {isChanging ? (
            "Söker..."
          ) : total === 0 ? (
            <>
              Inga druvor hittades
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
              Visar {total} {total === 1 ? "druva" : "druvor"}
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

      <div>
        <div
          aria-busy={isChanging}
          className={`transition-opacity duration-200 ${isChanging ? "opacity-50" : "opacity-100"}`}
        >
          {isLoading && (
            <ul className={gridClassName}>
              {Array.from({ length: GRAPES_PER_PAGE }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders have no identity
                <GuideCardSkeleton key={i} />
              ))}
            </ul>
          )}
          {pages.map((grapes, chunk) => {
            if (grapes.length === 0) return null;
            const ad = listAd(ads, chunk);
            return (
              <Fragment key={grapes[0].id}>
                <ul className={gridClassName}>
                  {grapes.map((grape) => (
                    <li
                      key={grape.id}
                      className="group lg:duration-200 lg:ease-in-out lg:hover:-translate-y-1.75"
                    >
                      <Link
                        href={`/druvor/${grape.slug}`}
                        aria-label={`Läs mer om ${grape.title}`}
                      >
                        <div className="relative h-50 w-full bg-[#F5F5F5]">
                          {grape.featuredImage?.node?.mediaItemUrl && (
                            <Image
                              src={grape.featuredImage.node.mediaItemUrl}
                              alt={
                                grape.featuredImage?.node?.altText
                                  ? grape.featuredImage.node.altText
                                  : `bild på ${grape.acf_grape?.druvtyp?.name}`
                              }
                              fill
                              style={{
                                objectFit: "cover",
                                borderRadius: "5px 5px 0px 0px",
                              }}
                            />
                          )}
                        </div>
                        <div className="h-17.25 w-full rounded-b-[10px] bg-[#F5F5F5] p-2">
                          <p className="text-[12px]">
                            {grape.acf_grape?.druvtyp?.name &&
                              grape.acf_grape.druvtyp.name}
                          </p>
                          <h3 className="text-[18px] md:group-hover:underline">
                            {grape.title}
                          </h3>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
                {ad && <Banner ad={ad} nested />}
              </Fragment>
            );
          })}
          {isFetchingNextPage && (
            <ul className={gridClassName}>
              {Array.from({ length: GRAPES_PER_PAGE }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders have no identity
                <GuideCardSkeleton key={`next-${i}`} />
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
      </div>
    </section>
  );
}
