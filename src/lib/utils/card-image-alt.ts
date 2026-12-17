function normalize(text: string) {
  return text.replace(/\s+/g, " ").trim().toLowerCase();
}

// For an image inside a link, or next to a heading, that already shows the
// title. An alt text that only repeats the title makes a screen reader say it
// twice, so it becomes empty. A text that describes the image is kept.
export function cardImageAlt(
  alt: string | null | undefined,
  title: string | null | undefined,
): string {
  if (!alt || !normalize(alt)) return "";
  if (title && normalize(alt) === normalize(title)) return "";
  return alt.trim();
}
