import "server-only";
import { cache } from "react";
import { wpQuery } from "@/lib/wp/client";
import { isPresent } from "@/lib/utils/is-present";
import { HIDDEN_AUTHOR_ID } from "./hidden-author";
import { AuthorQuery, AuthorsQuery } from "./queries";

// Cached per request so `generateMetadata` and the page share one fetch.
export const getAuthor = cache(async (username: string, search?: string) => {
  const data = await wpQuery(
    AuthorQuery,
    { id: username, search },
    { tags: ["post"] },
  );
  const user = data?.user;
  return user && user.databaseId !== HIDDEN_AUTHOR_ID ? user : null;
});

export type Author = NonNullable<Awaited<ReturnType<typeof getAuthor>>>;

// The writers listed on /skribenter, in the order set in WordPress.
export async function getWriters() {
  const data = await wpQuery(AuthorsQuery);
  return (
    data?.acfOptionsSkribenter?.acf_skribenter?.skribenter?.filter(isPresent) ??
    []
  );
}

export type Writer = Awaited<ReturnType<typeof getWriters>>[number];
