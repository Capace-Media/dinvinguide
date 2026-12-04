import { getWordList, type WordsPage } from "@/lib/api/words/get-word-list";
import { parseWordListParams } from "@/lib/api/words/word-list-params";

export type WordsResponse = { words: WordsPage };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const params = parseWordListParams(Object.fromEntries(searchParams));
  if (!params) {
    return Response.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const words = await getWordList(params);
  if (!words) {
    return Response.json({ error: "Failed to fetch" }, { status: 502 });
  }

  return Response.json({ words } satisfies WordsResponse);
}
