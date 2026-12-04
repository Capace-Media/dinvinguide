// Kept apart from `word-list-params.ts` on purpose: that file imports zod, and
// the client list imports these values.

// No letter has more than about 20 words, so one page holds a whole letter.
export const WORDS_PER_PAGE = 100;

// The letters of the glossary, by their WordPress slug. The client sends one
// of these, never a free value.
export const GLOSSARY_LETTERS = [
  "a",
  "b",
  "c",
  "d",
  "e",
  "f",
  "g",
  "h",
  "i",
  "j",
  "k",
  "l",
  "m",
  "n",
  "o",
  "p",
  "q",
  "r",
  "s",
  "t",
  "u",
  "v",
  "w",
  "x",
  "y",
  "z",
  "a-2",
  "a-3",
  "o-2",
] as const;
export type GlossaryLetter = (typeof GLOSSARY_LETTERS)[number];

// WordPress slugs for the Swedish letters.
const SWEDISH_LETTERS: Readonly<Partial<Record<GlossaryLetter, string>>> = {
  "a-2": "å",
  "a-3": "ä",
  "o-2": "ö",
};

export function letterLabel(letter: GlossaryLetter) {
  return SWEDISH_LETTERS[letter] ?? letter;
}
