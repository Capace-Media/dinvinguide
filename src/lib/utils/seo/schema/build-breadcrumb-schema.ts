import type { BreadcrumbList, WithContext } from "schema-dts";

export type Crumb = {
  readonly name: string;
  readonly path: string;
};

// The guide sections and the list page each one lives on. `druvor` has no
// list page of its own: the grape list is `/druvguiden`.
export const GUIDE_SECTIONS = {
  druvor: { name: "Druvor", path: "/druvguiden" },
  vinatlas: { name: "Vinatlas", path: "/vinatlas" },
  vinskolan: { name: "Vinskolan", path: "/vinskolan" },
  ordlistan: { name: "Ordlistan", path: "/ordlistan" },
  importorer: { name: "Svenska importörer", path: "/importorer" },
} as const satisfies Record<string, Crumb>;

export type GuideSection = keyof typeof GUIDE_SECTIONS;

const HOME: Crumb = { name: "Hem", path: "/" };
const GUIDE: Crumb = { name: "Guide", path: "/guide" };
const WRITERS: Crumb = { name: "Skribenter", path: "/skribenter" };

/**
 * Hem › Guide, then the section, then any pages below it. Pages below the
 * section are given in order, outermost first.
 */
export function guideTrail(
  section?: GuideSection,
  ...current: readonly Crumb[]
): readonly Crumb[] {
  return [
    HOME,
    GUIDE,
    ...(section ? [GUIDE_SECTIONS[section]] : []),
    ...current,
  ];
}

/**
 * Hem › Skribenter › the writer › the article. A writer without a name in
 * WordPress is left out rather than shown as an empty crumb.
 */
export function articleTrail({
  authorName,
  authorSlug,
  title,
  path,
}: {
  authorName?: string | null;
  authorSlug: string;
  title: string;
  path: string;
}): readonly Crumb[] {
  return [
    HOME,
    WRITERS,
    ...(authorName
      ? [{ name: authorName, path: `/skribenter/${authorSlug}` }]
      : []),
    { name: title, path },
  ];
}

/**
 * `BreadcrumbList` for the trail. The last crumb is the current page, so it
 * has no `item` URL, which Google allows.
 */
export function buildBreadcrumbSchema(
  crumbs: readonly Crumb[],
  baseUrl: string,
): WithContext<BreadcrumbList> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem" as const,
      position: index + 1,
      name: crumb.name,
      ...(index < crumbs.length - 1
        ? { item: `${baseUrl}${crumb.path === "/" ? "" : crumb.path}` }
        : {}),
    })),
  };
}
