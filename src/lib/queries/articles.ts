import type { PostsPage } from "@/lib/api/posts/get-posts";
import { ARTICLES_PER_PAGE } from "@/lib/api/posts/post-list-constants";
import { connectionQueryOptions } from "@/lib/queries/connection-query";

// `fetchPage` is for the server prefetch, which reads WordPress directly.
export function articlesQueryOptions(
  filters: { search?: string; authorName?: string } = {},
  fetchPage?: (request: { after?: string }) => Promise<PostsPage>,
) {
  return connectionQueryOptions<PostsPage>({
    name: "articles",
    endpoint: "/api/posts",
    responseKey: "posts",
    pageSize: ARTICLES_PER_PAGE,
    filters,
    fetchPage,
  });
}
