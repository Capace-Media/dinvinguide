import type { z } from "zod";
import { listParamsSchema, slug } from "@/lib/api/list-params";

// The query string of `/api/posts`; parse it with `parseListParams`. The
// articles of one writer are filtered by the writer's slug.
export const postsParamsSchema = listParamsSchema.extend({
  authorName: slug.optional(),
});

export type PostsParams = z.output<typeof postsParamsSchema>;
