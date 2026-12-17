import { describe, expect, it } from "vitest";
import {
  articleTrail,
  buildBreadcrumbSchema,
  guideTrail,
} from "./build-breadcrumb-schema";

const BASE = "https://dinvinguide.se";

describe("guideTrail", () => {
  it("starts with Hem and Guide", () => {
    expect(guideTrail()).toEqual([
      { name: "Hem", path: "/" },
      { name: "Guide", path: "/guide" },
    ]);
  });

  it("puts Druvor on the grape list page", () => {
    expect(guideTrail("druvor")[2]).toEqual({
      name: "Druvor",
      path: "/druvguiden",
    });
  });

  it("appends the current pages after the section, outermost first", () => {
    const trail = guideTrail(
      "vinatlas",
      { name: "Bordeaux", path: "/vinatlas/bordeaux" },
      { name: "Médoc", path: "/vinatlas/bordeaux/medoc" },
    );

    expect(trail.map((crumb) => crumb.name)).toEqual([
      "Hem",
      "Guide",
      "Vinatlas",
      "Bordeaux",
      "Médoc",
    ]);
  });
});

describe("buildBreadcrumbSchema", () => {
  const schema = buildBreadcrumbSchema(
    guideTrail("vinskolan", {
      name: "Barolo-skolan",
      path: "/vinskolan/barolo-skolan",
    }),
    BASE,
  );
  const items = schema.itemListElement as readonly {
    position: number;
    name: string;
    item?: string;
  }[];

  it("numbers the items from 1 in order", () => {
    expect(items.map((item) => item.position)).toEqual([1, 2, 3, 4]);
  });

  it("uses absolute URLs, with the home page as the bare site URL", () => {
    expect(items.map((item) => item.item)).toEqual([
      BASE,
      `${BASE}/guide`,
      `${BASE}/vinskolan`,
      undefined,
    ]);
  });

  it("leaves the item URL off the current page", () => {
    expect(items.at(-1)).not.toHaveProperty("item");
    expect(items.at(-1)?.name).toBe("Barolo-skolan");
  });
});

describe("articleTrail", () => {
  const trail = articleTrail({
    authorName: "Fredrik Schelin",
    authorSlug: "fredrikschelin",
    title: "Jeanmaire – champagne med rötter i Côte des Blancs",
    path: "/skribenter/fredrikschelin/jeanmaire",
  });

  it("goes Hem › Skribenter › the writer › the article", () => {
    expect(trail).toEqual([
      { name: "Hem", path: "/" },
      { name: "Skribenter", path: "/skribenter" },
      { name: "Fredrik Schelin", path: "/skribenter/fredrikschelin" },
      {
        name: "Jeanmaire – champagne med rötter i Côte des Blancs",
        path: "/skribenter/fredrikschelin/jeanmaire",
      },
    ]);
  });

  it("gives Google a four-level BreadcrumbList", () => {
    const items = buildBreadcrumbSchema(trail, BASE)
      .itemListElement as readonly {
      position: number;
      name: string;
      item?: string;
    }[];
    expect(items).toHaveLength(4);
    expect(items[2]?.item).toBe(`${BASE}/skribenter/fredrikschelin`);
    expect(items[3]).not.toHaveProperty("item");
  });

  it("leaves out the writer when WordPress has no name for them", () => {
    const names = articleTrail({
      authorName: null,
      authorSlug: "fredrikschelin",
      title: "Artikel",
      path: "/skribenter/fredrikschelin/artikel",
    }).map((crumb) => crumb.name);
    expect(names).toEqual(["Hem", "Skribenter", "Artikel"]);
  });
});
