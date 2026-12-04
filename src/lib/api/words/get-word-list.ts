import "server-only";
import { wpQuery } from "@/lib/wp/client";
import { WordsByLetterQuery } from "./queries";
import { WORDS_PER_PAGE } from "./word-list-constants";
import type { WordListParams } from "./word-list-params";

const NO_WORDS = {
  edges: [],
  pageInfo: {
    hasNextPage: false,
    hasPreviousPage: false,
    startCursor: null,
    endCursor: null,
    total: 0,
  },
};

// The words of one letter, `null` when WordPress fails. A letter that has no
// term in WordPress (no word has ever been filed under it) has no words.
export async function getWordList({ letter, after }: WordListParams) {
  const data = await wpQuery(WordsByLetterQuery, {
    id: letter,
    first: WORDS_PER_PAGE,
    after,
  });
  if (!data) return null;
  return data.letter?.glossaries ?? NO_WORDS;
}

export type WordsPage = NonNullable<Awaited<ReturnType<typeof getWordList>>>;
