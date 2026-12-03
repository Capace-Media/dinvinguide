import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import TopNav from "./topnav";

// The generated icon files are `.js` files containing JSX, which Vitest does
// not transform.
vi.mock("@/components/icons", () => ({
  BcTopNav: () => null,
  DarkBcLogo: () => null,
  DarkDlLogo: () => null,
  DinSpritguideDark: () => null,
  DinSpritguideWhite: () => null,
  DlTopNav: () => null,
}));
vi.mock("@/hooks/use-route-style", () => ({ default: () => false }));

// Splits the markup of the single `<ul>` into its direct children.
function listChildren(html: string) {
  const list = html.match(/<ul[^>]*>([\s\S]*)<\/ul>/)?.[1] ?? "";
  const children: string[] = [];
  let depth = 0;
  let start = 0;
  for (const tag of list.matchAll(/<(\/?)([a-z0-9]+)[^>]*?(\/?)>/gi)) {
    const [, closing, , selfClosing] = tag;
    if (closing) depth -= 1;
    else if (!selfClosing) depth += 1;
    if (depth === 0) {
      children.push(list.slice(start, tag.index + tag[0].length));
      start = tag.index + tag[0].length;
    }
  }
  return children;
}

describe("TopNav", () => {
  it("only has list items as direct children of the list", () => {
    const children = listChildren(renderToStaticMarkup(<TopNav />));

    expect(children.length).toBeGreaterThan(0);
    for (const child of children) {
      expect(child).toMatch(/^<li[\s>]/);
    }
  });

  it("links to the three partner sites", () => {
    const html = renderToStaticMarkup(<TopNav />);

    expect(
      [...html.matchAll(/<a\s[^>]*href="([^"]*)"/g)].map(([, href]) => href),
    ).toEqual([
      "https://bestchampagne.se/",
      "/dryckeslistan",
      "https://www.dinspritguide.se/",
    ]);
  });
});
