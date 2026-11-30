import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import PostCard, { type PostCardPost } from "./post-card";

// The generated icon files are `.js` files containing JSX, which Vitest does
// not transform.
vi.mock("@/components/icons", () => ({
  ArrowRight: () => null,
  DvLogoWhiteMini: () => null,
}));

const basePost = {
  id: "1",
  slug: "sofias-tips",
  title: "Sofias tips",
  modifiedGmt: "2026-11-30T10:00:00",
  acf_posts: { ingress: "En kort ingress" },
  featuredImage: null,
  author: { node: { name: "Sofia Ander", slug: "sofiaander" } },
} as unknown as PostCardPost;

function links(html: string) {
  return [
    ...html.matchAll(/<a\s[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g),
  ].map(([, href, inner]) => ({ href, text: inner.replace(/<[^>]*>/g, "") }));
}

describe("PostCard", () => {
  it("links the title to the article and the author badge to the author", () => {
    const html = renderToStaticMarkup(<PostCard post={basePost} />);

    expect(links(html)).toEqual([
      { href: "/skribenter/sofiaander/sofias-tips", text: "Sofias tips" },
      { href: "/skribenter/sofiaander", text: "Skribent: Sofia Ander" },
    ]);
  });

  it("never nests interactive elements inside a link", () => {
    const html = renderToStaticMarkup(<PostCard post={basePost} />);

    expect(html).not.toMatch(
      /<a\s[^>]*>(?:(?!<\/a>)[\s\S])*<(?:a|button)[\s>]/,
    );
  });

  it("links by uri and renders no author link when there is no author slug", () => {
    const page = {
      ...basePost,
      uri: "/vinskolan/grunder/",
      author: null,
    } as PostCardPost;

    expect(links(renderToStaticMarkup(<PostCard post={page} />))).toEqual([
      { href: "/vinskolan/grunder", text: "Sofias tips" },
    ]);
  });
});
