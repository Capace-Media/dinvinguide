# List Queries

Lists with search, filters and "Ladda fler" (articles, grapes, recipes, drinks, ...) work like `/artiklar` and `/druvguiden`. Copy those: `src/lib/queries/grapes.ts`, `src/app/api/grapes/route.ts`, `src/lib/api/grapes/grape-list-params.ts`, `src/app/(guide)/druvguiden/page.tsx` and `src/components/features/druvguiden/grape-list.tsx`.

## Rules

- The page renders the first page on the server (prefetch + `HydrationBoundary`). Search, filters and "Ladda fler" run in the client with TanStack Query against a `GET` route under `src/app/api`.
- Never read `searchParams` for pagination, search or filters. It makes the page dynamic, so an unknown slug answers 200 instead of 404. A route with a slug exports `generateStaticParams` (`return []`).
- Never use a Server Action to read a list (see `AGENTS.md`).
- Use the shared `connectionQueryOptions` and `useConnectionList`. Do not add a hook or a generic list component per resource. Each resource has only a small `xQueryOptions` file, a params schema only if it has filters, and its own list markup.
- Prefetch with `queryClient.infiniteQuery(...).catch(noop)`, not the deprecated `prefetchInfiniteQuery`, and await it so page 1 is in the HTML.
- The data function must return `edges[].node` and `pageInfo { hasNextPage, endCursor, total }`.
- Keep the page size and the filter values in a file without zod: the client imports it.

## Public route

- Validate with `parseListParams(schema, …)` from `src/lib/api/list-params.ts`. A list without filters uses `listParamsSchema` (`after` + `search`) as it is; a list with filters exports a schema that extends it (`slug`, `z.enum(...)`). Do not write a parse function per resource or copy the cursor and search rules.
- The client sends a slug or a value from an `as const` list, never a WordPress id. The page size is fixed on the server and a `first` from the client is ignored. `search` is trimmed and capped at 100 characters, `after` at 200. Bad input answers 400 without calling WordPress, and a WordPress failure answers 502.
- Add the route to `PUBLIC_ROUTES` in `tests/integration/api-auth.test.ts` with a reason. Ask the repository owner first (see `AGENTS.md`).
- Tests (`docs/testing.md`): the rules of a resource schema, and `tests/integration/api-input.test.ts` for the route.

## Look and behaviour

- Items are `ContentCard`s (`src/components/shared/content-card.tsx`): image, a small label and a title. Map the resource to it in the list; do not write a new card.
- The title has the thin beige line under it (`my-3 h-1.25 w-full bg-brand-beige`). Title and `SearchInput` (with `total`) on one row. A list with filters has the title on its own row, and the filters and the `SearchInput` on the row below, on the same level. "Rensa filter" appears next to it when something is filtered.
- Filters are `Button`s with `aria-pressed` (selected: `default`, others: `outline`), not images.
- A status line (`aria-live="polite"`) only when filtered.
- A new search or filter keeps the old list on screen, dimmed with `aria-busy`. Skeletons are only for the first load and the next page.
- The list loads by itself while the visitor scrolls (`useLoadOnScroll`), one page at a time, for the first `AUTO_LOAD_PAGES` pages. After that "Ladda fler" takes over, so the footer can be reached. The button is always there for keyboard and screen reader users.
- Render the pages one `<ul>` per page (`pages` from `useConnectionList`) with an ad after each (`listAd`, `Banner nested`). The page passes `ads` from `getDefaultAds()`.
- Do not virtualise the list (TanStack Virtual): the DOM only holds what has been loaded, and a responsive grid breaks Ctrl+F, screen readers and scroll position. Measure first.
- Search and filters are not in the URL, so a filtered list cannot be linked. Mention it in the PR.

## Not migrated yet

`GuideList` (vinskolan, vinatlas) still uses its own query instead of `useConnectionList`. Move them when you touch them.
