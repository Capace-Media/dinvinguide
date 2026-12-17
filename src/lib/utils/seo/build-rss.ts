import { escapeXml, gmtToLastModified } from "@/lib/utils/seo/sitemaps";

// The fields of a post card that the feed reads (see `PostCardFields`).
type FeedPost = {
  title?: string | null;
  slug?: string | null;
  modifiedGmt?: string | null;
  acf_posts?: { ingress?: string | null } | null;
  author?: {
    node?: { name?: string | null; slug?: string | null } | null;
  } | null;
};

type FeedChannel = {
  baseUrl: string;
  title: string;
  description: string;
};

// A WordPress GMT date (`2026-12-07T08:29:37`, UTC without a time zone) as an
// RFC 822 date, which is what RSS 2.0 requires. An invalid date gives undefined.
function toRfc822(gmt: string | null | undefined): string | undefined {
  const iso = gmtToLastModified(gmt);
  return iso ? new Date(iso).toUTCString() : undefined;
}

function tag(name: string, value: string | undefined): string {
  return value ? `<${name}>${escapeXml(value)}</${name}>` : "";
}

function buildItem(baseUrl: string, post: FeedPost): string | null {
  const authorSlug = post.author?.node?.slug;
  // An article without a title, slug or author slug has no valid `/skribenter` URL.
  if (!post.title || !post.slug || !authorSlug) return null;

  const url = `${baseUrl}/skribenter/${authorSlug}/${post.slug}`;
  return [
    "    <item>",
    `      ${tag("title", post.title)}`,
    `      ${tag("link", url)}`,
    `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
    post.modifiedGmt && toRfc822(post.modifiedGmt)
      ? `      ${tag("pubDate", toRfc822(post.modifiedGmt))}`
      : "",
    post.acf_posts?.ingress
      ? `      ${tag("description", post.acf_posts.ingress)}`
      : "",
    post.author?.node?.name
      ? `      ${tag("dc:creator", post.author.node.name)}`
      : "",
    "    </item>",
  ]
    .filter(Boolean)
    .join("\n");
}

// An RSS 2.0 feed of the given posts, newest first as passed in.
export function buildRss(
  channel: FeedChannel,
  posts: readonly (FeedPost | null | undefined)[],
): string {
  const { baseUrl } = channel;
  const items = posts.flatMap((post) => {
    const item = post ? buildItem(baseUrl, post) : null;
    return item ? [item] : [];
  });
  const lastBuildDate = posts
    .map((post) => toRfc822(post?.modifiedGmt))
    .find((date) => date !== undefined);

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(channel.title)}</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>${escapeXml(channel.description)}</description>
    <language>sv</language>
    <atom:link href="${escapeXml(`${baseUrl}/feed.xml`)}" rel="self" type="application/rss+xml" />
${lastBuildDate ? `    <lastBuildDate>${lastBuildDate}</lastBuildDate>\n` : ""}${items.join("\n")}
  </channel>
</rss>
`;
}
