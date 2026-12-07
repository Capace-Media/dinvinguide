import { parseListParams } from "@/lib/api/list-params";
import { getPosts, type PostsPage } from "@/lib/api/posts/get-posts";
import { ARTICLES_PER_PAGE } from "@/lib/api/posts/post-list-constants";
import { postsParamsSchema } from "@/lib/api/posts/posts-params";

export type PostsResponse = { posts: PostsPage };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const params = parseListParams(
    postsParamsSchema,
    Object.fromEntries(searchParams),
  );
  if (!params) {
    return Response.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const posts = await getPosts({ first: ARTICLES_PER_PAGE, ...params });
  if (!posts) {
    return Response.json({ error: "Failed to fetch" }, { status: 502 });
  }

  return Response.json({ posts } satisfies PostsResponse);
}
