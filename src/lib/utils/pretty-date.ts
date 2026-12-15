export default function prettyDate(uglyDate?: string | null) {
  if (!uglyDate) {
    return uglyDate;
  }

  return new Intl.DateTimeFormat("sv-SE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(uglyDate));
}
