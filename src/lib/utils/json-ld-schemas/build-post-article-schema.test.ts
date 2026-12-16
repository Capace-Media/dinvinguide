import { describe, expect, it } from "vitest";
import { buildPostArticleSchema } from "./build-post-article-schema";

const url = "https://dinvinguide.se/skribenter/anders/chablis";
const post = {
  title: "Chablis",
  modifiedGmt: "2021-04-06T05:17:55",
  acf_posts: { ingress: "Om Chablis" },
  featuredImage: {
    node: { mediaItemUrl: "https://cloud.dinvinguide.se/a.jpg" },
  },
  author: { name: "Anders Levander" },
  seo: { opengraphModifiedTime: "2026-03-01T10:00:00+00:00" },
};

describe("buildPostArticleSchema", () => {
  it("uses the real modified time as dateModified", () => {
    expect(buildPostArticleSchema(post, url)).toMatchObject({
      datePublished: "2021-04-06T05:17:55",
      dateModified: "2026-03-01T10:00:00+00:00",
    });
  });

  it("falls back to the publish date when there is no seo, as in a preview", () => {
    expect(buildPostArticleSchema({ ...post, seo: null }, url)).toMatchObject({
      dateModified: "2021-04-06T05:17:55",
    });
  });

  it("falls back to the publish date when the modified time is empty", () => {
    const empty = { seo: { opengraphModifiedTime: null } };
    expect(buildPostArticleSchema({ ...post, ...empty }, url)).toMatchObject({
      dateModified: "2021-04-06T05:17:55",
    });
  });

  it("returns null when there is no post", () => {
    expect(buildPostArticleSchema(null, url)).toBeNull();
  });
});
