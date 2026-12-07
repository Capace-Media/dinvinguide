import { z } from "zod";
import { cursor } from "@/lib/api/list-params";
import { GLOSSARY_LETTERS } from "./word-list-constants";

// No search: a letter has only a handful of words.
// The query string of `/api/words`; parse it with `parseListParams`.
export const wordListParamsSchema = z.object({
  letter: z.enum(GLOSSARY_LETTERS),
  after: cursor,
});

export type WordListParams = z.output<typeof wordListParamsSchema>;
