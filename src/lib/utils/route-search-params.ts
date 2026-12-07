// The query string of a page or a route, as Next.js passes it.
export type RouteSearchParams = Readonly<
  Record<string, string | string[] | undefined>
>;
