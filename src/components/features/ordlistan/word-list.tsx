"use client";

import { MoveRight } from "lucide-react";
import Link from "next/link";
import { Fragment, useState } from "react";
import Banner from "@/components/shared/ads/banner";
import { listAd } from "@/components/shared/ads/list-ad";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useConnectionList } from "@/hooks/use-connection-list";
import { useLoadOnScroll } from "@/hooks/use-load-on-scroll";
import type { AdSlots } from "@/lib/api/ads/ad-slots";
import {
  GLOSSARY_LETTERS,
  type GlossaryLetter,
  letterLabel,
} from "@/lib/api/words/word-list-constants";
import { wordsQueryOptions } from "@/lib/queries/words";

const listClassName =
  "grid border-b-2 border-brand-dark py-8 pb-12 lg:grid-cols-3 lg:gap-14";

type Props = {
  // An ad is shown after each page of words.
  ads: AdSlots;
};

export default function WordList({ ads }: Props) {
  const [letter, setLetter] = useState<GlossaryLetter>("a");

  const {
    pages,
    total,
    error,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useConnectionList(wordsQueryOptions(letter));

  const loadMoreRef = useLoadOnScroll({
    loadedPages: pages.length,
    hasNextPage,
    isFetchingNextPage,
    hasError: !!error,
    fetchNextPage,
  });

  // Another letter is loading; the previous one stays on screen.
  const isChanging = isFetching && !isFetchingNextPage && !isLoading;

  return (
    <div className="layout bg-white">
      <fieldset className="flex w-full flex-wrap justify-center gap-2">
        <legend className="sr-only">Välj bokstav</legend>
        {GLOSSARY_LETTERS.map((slug) => {
          const selected = slug === letter;
          return (
            <Button
              key={slug}
              variant={selected ? "default" : "outline"}
              className="uppercase"
              aria-pressed={selected}
              onClick={() => setLetter(slug)}
            >
              {letterLabel(slug)}
            </Button>
          );
        })}
      </fieldset>

      <section className="py-10">
        <h2 className="py-4 text-[6.9rem] leading-[6.9rem] uppercase">
          {letterLabel(letter)}
        </h2>

        {error && <p role="alert">Något gick fel. Försök igen om en stund.</p>}

        {!isLoading && !error && !isChanging && total === 0 && (
          <p aria-live="polite" className="text-muted-foreground">
            Inga ord på {letterLabel(letter).toUpperCase()} än.
          </p>
        )}

        <div
          aria-busy={isChanging}
          className={`transition-opacity duration-200 ${isChanging ? "opacity-50" : "opacity-100"}`}
        >
          {isLoading && (
            <ul className={listClassName}>
              {Array.from({ length: 9 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders have no identity
                <li key={i}>
                  <Skeleton className="h-6 w-3/4" />
                </li>
              ))}
            </ul>
          )}
          {pages.map((words, chunk) => {
            if (words.length === 0) return null;
            const ad = listAd(ads, chunk);
            return (
              <Fragment key={words[0].id}>
                <ul className={listClassName}>
                  {words.map((word) => (
                    <li key={word.id}>
                      <Link
                        className="flex items-center justify-between pr-20"
                        href={`/ordlistan/${word.slug}`}
                      >
                        {word.title}
                        <MoveRight
                          className="size-6"
                          strokeWidth={1}
                          aria-hidden
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
                {ad && <Banner ad={ad} nested />}
              </Fragment>
            );
          })}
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
    </div>
  );
}
