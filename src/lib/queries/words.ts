import type { WordsPage } from "@/lib/api/words/get-word-list";
import {
  type GlossaryLetter,
  WORDS_PER_PAGE,
} from "@/lib/api/words/word-list-constants";
import { connectionQueryOptions } from "@/lib/queries/connection-query";

// `fetchPage` is for the server prefetch, which reads WordPress directly.
export function wordsQueryOptions(
  letter: GlossaryLetter,
  fetchPage?: (request: { after?: string }) => Promise<WordsPage>,
) {
  return connectionQueryOptions<WordsPage>({
    name: "words",
    endpoint: "/api/words",
    responseKey: "words",
    pageSize: WORDS_PER_PAGE,
    filters: { letter },
    fetchPage,
  });
}
