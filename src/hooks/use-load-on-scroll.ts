"use client";

import { useEffect } from "react";
import { useInView } from "react-intersection-observer";

// How many pages load by themselves. After that "Ladda fler" takes over, so the
// footer can be reached on a list with thousands of items.
export const AUTO_LOAD_PAGES = 5;

// Loads the next page when the element in `ref` (put it just above the "Ladda
// fler" button) comes within 600 px of the screen.
//
// Only one page loads at a time: nothing starts while a page is on its way, and
// `cancelRefetch: false` makes a second call wait instead of cancelling the
// request in progress. The new cards push the element out of view, so the next
// page waits until the visitor scrolls there again.
export function useLoadOnScroll({
  loadedPages,
  hasNextPage,
  isFetchingNextPage,
  hasError,
  fetchNextPage,
}: {
  loadedPages: number;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  // A failed page stops the loading, so the list does not retry in a loop.
  // The button still works.
  hasError: boolean;
  fetchNextPage: (options?: { cancelRefetch?: boolean }) => Promise<unknown>;
}) {
  const { ref, inView } = useInView({ rootMargin: "600px" });

  const shouldLoad =
    inView &&
    hasNextPage &&
    !isFetchingNextPage &&
    !hasError &&
    loadedPages < AUTO_LOAD_PAGES;

  useEffect(() => {
    if (shouldLoad) void fetchNextPage({ cancelRefetch: false });
  }, [shouldLoad, fetchNextPage]);

  return ref;
}
