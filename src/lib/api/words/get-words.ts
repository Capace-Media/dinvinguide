import "server-only";
import { cache } from "react";
import { wpQuery } from "@/lib/wp/client";
import { WordQuery } from "./queries";

// Shared by the glossary word page and its generateMetadata, so one request
// per render.
export const getWord = cache(async (slug: string) => {
  const data = await wpQuery(WordQuery, { id: `/glossary/${slug}` });
  return data?.glossary ?? null;
});
