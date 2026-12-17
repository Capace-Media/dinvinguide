import { describe, expect, it } from "vitest";
import { buildRss } from "./build-rss";

const channel = {
  baseUrl: "https://dinvinguide.se",
  title: "DinVinguide.se",
  description: "Vin & mat",
};

const post = {
  title: "Chablis & Petit Chablis",
  slug: "chablis",
  modifiedGmt: "2026-12-14T07:00:08",
  acf_posts: { ingress: "Om <b>Chablis</b>" },
  author: { node: { name: "Anders Levander", slug: "anders" } },
};

describe("buildRss", () => {
  it("builds an item with the article URL, RFC 822 date and author", () => {
    const xml = buildRss(channel, [post]);

    expect(xml).toContain("<title>Chablis &amp; Petit Chablis</title>");
    expect(xml).toContain(
      "<link>https://dinvinguide.se/skribenter/anders/chablis</link>",
    );
    expect(xml).toContain(
      '<guid isPermaLink="true">https://dinvinguide.se/skribenter/anders/chablis</guid>',
    );
    expect(xml).toContain("<pubDate>Mon, 14 Dec 2026 07:00:08 GMT</pubDate>");
    expect(xml).toContain("<dc:creator>Anders Levander</dc:creator>");
    expect(xml).toContain("<lastBuildDate>Mon, 14 Dec 2026 07:00:08 GMT");
  });

  it("escapes markup in the ingress", () => {
    const xml = buildRss(channel, [post]);

    expect(xml).toContain(
      "<description>Om &lt;b&gt;Chablis&lt;/b&gt;</description>",
    );
    expect(xml).not.toContain("<b>");
  });

  it("points to itself so readers can find the feed", () => {
    expect(buildRss(channel, [])).toContain(
      '<atom:link href="https://dinvinguide.se/feed.xml" rel="self" type="application/rss+xml" />',
    );
  });

  it("leaves out a post without a title, slug or author slug", () => {
    const xml = buildRss(channel, [
      { ...post, title: null },
      { ...post, slug: null },
      { ...post, author: null },
      { ...post, author: { node: {} } },
      null,
    ]);

    expect(xml).not.toContain("<item>");
    expect(xml).not.toMatch(/undefined|null/);
  });

  it("leaves out an invalid date, an empty ingress and a missing author name", () => {
    const xml = buildRss(channel, [
      {
        ...post,
        modifiedGmt: "not a date",
        acf_posts: { ingress: null },
        author: { node: { slug: "anders" } },
      },
    ]);

    expect(xml).toContain("<item>");
    expect(xml).not.toContain("<pubDate>");
    expect(xml).not.toContain("<description>Om");
    expect(xml).not.toContain("<dc:creator>");
    expect(xml).not.toContain("<lastBuildDate>");
  });
});
