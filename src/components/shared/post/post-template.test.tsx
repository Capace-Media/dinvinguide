import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import PostTemplate, { type PostTemplatePost } from "./post-template";

// The generated icon files are `.js` files containing JSX, which Vitest does
// not transform.
vi.mock("@/components/icons", () => ({
  Biggermail: () => null,
  Facebook: () => null,
  Instagram: () => null,
  ArrowRight: () => null,
  DvLogoWhiteMini: () => null,
}));

const post = {
  title: "Jeanmaire – Champagne med rötter i Côte des Blancs",
  modifiedGmt: "2026-11-30T10:00:00",
  acf_posts: {
    ingress: "En kort ingress",
    sektioner: [
      {
        fieldGroupName: "Post_AcfPosts_Sektioner_Brodtext",
        text: "<p>Brödtext som Google och AI-sökning måste kunna läsa.</p>",
      },
      {
        fieldGroupName: "Post_AcfPosts_Sektioner_Citat",
        text: "Ett citat ur artikeln",
      },
      {
        fieldGroupName: "Post_AcfPosts_Sektioner_Faktalada",
        text: "<p>Fakta om huset</p>",
      },
    ],
  },
  author: { name: "Fredrik Schelin", slug: "fredrikschelin" },
} as unknown as PostTemplatePost;

// `renderToStaticMarkup` is the server render: what a crawler that does not
// run JavaScript receives.
describe("PostTemplate server render", () => {
  it("includes every article body block in the server HTML", () => {
    const html = renderToStaticMarkup(<PostTemplate post={post} />);

    expect(html).toContain(
      "Brödtext som Google och AI-sökning måste kunna läsa.",
    );
    expect(html).toContain("Ett citat ur artikeln");
    expect(html).toContain("Fakta om huset");
  });

  it("keeps the heading and intro in the server HTML", () => {
    const html = renderToStaticMarkup(<PostTemplate post={post} />);

    expect(html).toContain("Champagne med rötter i Côte des Blancs");
    expect(html).toContain("En kort ingress");
  });

  it("renders exactly one h1, also when the post has content and old content", () => {
    const withBody = {
      ...post,
      content: "<p>Innehåll från WordPress</p>",
      acf_oldcontent: { oldContentAcf: "<p>Gammalt innehåll</p>" },
    } as unknown as PostTemplatePost;
    const html = renderToStaticMarkup(<PostTemplate post={withBody} />);

    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toContain("Innehåll från WordPress");
    expect(html).toContain("Gammalt innehåll");
  });
});
