import { describe, expect, it } from "vitest";
import { buildMetadata, SITE_ROBOTS } from "./build-metadata";

const fallback = { title: "Zilga", description: "Om druvan Zilga" };

describe("buildMetadata", () => {
  it("uses the Yoast title and description when there are some", () => {
    const meta = buildMetadata({
      path: "/druvor/zilga",
      seo: { title: "Zilga druva", metaDesc: "Allt om Zilga" },
      fallback,
    });

    expect(meta.title).toBe("Zilga druva");
    expect(meta.description).toBe("Allt om Zilga");
  });

  it("falls back to the given title and description when Yoast has none", () => {
    const meta = buildMetadata({
      path: "/druvor/zilga",
      seo: { title: "", metaDesc: null },
      fallback,
    });

    expect(meta.title).toBe("Zilga");
    expect(meta.description).toBe("Om druvan Zilga");
  });

  it("falls back when the page has no Yoast data at all", () => {
    expect(buildMetadata({ path: "/x", seo: null, fallback }).title).toBe(
      "Zilga",
    );
  });

  it("uses the page path as canonical and og:url", () => {
    const meta = buildMetadata({ path: "/druvor/zilga", fallback });

    expect(meta.alternates?.canonical).toBe("/druvor/zilga");
    expect(meta.openGraph?.url).toBe("/druvor/zilga");
  });

  it("keeps the RSS feed link, which a page's alternates would otherwise drop", () => {
    const meta = buildMetadata({ path: "/druvor/zilga", fallback });

    expect(meta.alternates?.types).toEqual({
      "application/rss+xml": "/feed.xml",
    });
  });

  describe("images", () => {
    it("emits no image entries without an image", () => {
      const meta = buildMetadata({
        path: "/x",
        seo: { opengraphImage: { mediaItemUrl: "", altText: "" } },
        fallback,
      });

      expect(meta.openGraph?.images).toBeUndefined();
      expect(meta.twitter?.images).toBeUndefined();
    });

    it("uses the Yoast image as one entry without made-up sizes", () => {
      const meta = buildMetadata({
        path: "/x",
        seo: {
          opengraphImage: { mediaItemUrl: "https://cdn/a.jpg", altText: "A" },
        },
        fallback,
      });

      expect(meta.openGraph?.images).toEqual([
        { url: "https://cdn/a.jpg", alt: "A" },
      ]);
    });

    it("prefers an image override over the Yoast image", () => {
      const meta = buildMetadata({
        path: "/x",
        seo: { opengraphImage: { mediaItemUrl: "https://cdn/yoast.jpg" } },
        image: { url: "https://cdn/author.jpg", alt: "Skribent" },
        fallback,
      });

      expect(meta.openGraph?.images).toEqual([
        { url: "https://cdn/author.jpg", alt: "Skribent" },
      ]);
      expect(meta.twitter?.images).toEqual(["https://cdn/author.jpg"]);
    });
  });

  describe("twitter", () => {
    it("is a large image card when there is an image", () => {
      const meta = buildMetadata({
        path: "/x",
        image: { url: "https://cdn/a.jpg" },
        fallback,
      });

      expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
    });

    it("is a plain summary card without an image", () => {
      expect(buildMetadata({ path: "/x", fallback }).twitter).toMatchObject({
        card: "summary",
      });
    });

    it("prefers the Yoast twitter fields over the Open Graph ones", () => {
      const meta = buildMetadata({
        path: "/x",
        seo: { opengraphTitle: "OG", twitterTitle: "TW" },
        fallback,
      });

      expect(meta.openGraph?.title).toBe("OG");
      expect(meta.twitter?.title).toBe("TW");
    });
  });

  it("never sets robots, whatever Yoast says: pages are always indexable", () => {
    const meta = buildMetadata({
      path: "/x",
      seo: {
        metaRobotsNoindex: "noindex",
        metaRobotsNofollow: "nofollow",
      } as never,
      fallback,
    });

    expect(meta.robots).toBeUndefined();
  });

  describe("article", () => {
    const article = {
      publishedTime: "2026-01-01T00:00:00",
      modifiedTime: "2026-02-01T00:00:00",
      authors: [
        { name: "Anna", url: "https://dinvinguide.se/skribenter/anna" },
      ],
    };

    it("sets article fields and authors for an article", () => {
      const meta = buildMetadata({
        path: "/x",
        type: "article",
        article,
        fallback,
      });

      expect(meta.openGraph).toMatchObject({
        type: "article",
        publishedTime: article.publishedTime,
        modifiedTime: article.modifiedTime,
        authors: ["https://dinvinguide.se/skribenter/anna"],
      });
      expect(meta.authors).toEqual([
        { name: "Anna", url: "https://dinvinguide.se/skribenter/anna" },
      ]);
    });

    it("leaves article fields out of other page types", () => {
      const meta = buildMetadata({ path: "/x", article, fallback });

      expect(meta.openGraph).toMatchObject({ type: "website" });
      expect(meta.openGraph).not.toHaveProperty("publishedTime");
    });
  });
});

describe("SITE_ROBOTS", () => {
  it("lets Google show large image previews, full snippets and video previews", () => {
    expect(SITE_ROBOTS).toMatchObject({
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    });
  });

  it("gives Googlebot the same directives", () => {
    expect(SITE_ROBOTS.googleBot).toMatchObject({
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    });
  });
});
