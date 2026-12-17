import type { Metadata } from "next";

// `<link rel="alternate" type="application/rss+xml">`. A page's `alternates`
// replaces the root layout's, so every page that sets `alternates` adds this.
export const FEED_ALTERNATES = {
  "application/rss+xml": "/feed.xml",
} as const;

// The Yoast fields metadata reads. Both `SeoFields` (posts, pages) and
// `TaxonomySeoFields` (categories) satisfy it.
export interface SeoMeta {
  title?: string | null;
  metaDesc?: string | null;
  opengraphTitle?: string | null;
  opengraphDescription?: string | null;
  opengraphSiteName?: string | null;
  opengraphImage?: SeoImage | null;
  twitterTitle?: string | null;
  twitterDescription?: string | null;
  twitterImage?: SeoImage | null;
}

interface SeoImage {
  mediaItemUrl?: string | null;
  altText?: string | null;
}

export interface MetadataImage {
  url?: string | null;
  alt?: string | null;
}

export interface MetadataAuthor {
  name?: string | null;
  // Absolute URL of the author's page.
  url: string;
}

export interface BuildMetadataInput {
  // The page's own path on this site, for example `/druvor/zilga`. Used for
  // the canonical URL and `og:url`; `metadataBase` in the root layout turns it
  // into an absolute URL. This is not the WordPress URI, which can differ.
  path: string;
  seo?: SeoMeta | null;
  // Used when WordPress has no Yoast title or description for the page.
  fallback: { title: string; description?: string };
  // Overrides the Yoast image, for pages whose picture is not the Yoast one
  // (an author's photo, for example).
  image?: MetadataImage | null;
  type?: "website" | "article" | "profile";
  article?: {
    publishedTime?: string | null;
    modifiedTime?: string | null;
    authors?: readonly MetadataAuthor[];
  };
}

const SITE_NAME = "DinVinguide.se";

// Site-wide robots directives, used by the root layout. The `max-*` values let
// Google show large image previews (needed for Discover), full snippets and
// full video previews. A page that sets its own `robots` replaces this whole
// object, as `/sok` does with `noindex`.
const SEARCH_DIRECTIVES = {
  index: true,
  follow: true,
  "max-image-preview": "large",
  "max-snippet": -1,
  "max-video-preview": -1,
} as const;

export const SITE_ROBOTS = {
  ...SEARCH_DIRECTIVES,
  googleBot: SEARCH_DIRECTIVES,
} satisfies Metadata["robots"];

const present = <T>(value: T | null | undefined): value is T =>
  value !== null && value !== undefined && value !== "";

export function buildMetadata({
  path,
  seo,
  fallback,
  image,
  type = "website",
  article,
}: BuildMetadataInput): Metadata {
  const title = seo?.title || fallback.title;
  const description = seo?.metaDesc || fallback.description;

  const ogImage: MetadataImage | undefined = present(image?.url)
    ? image
    : present(seo?.opengraphImage?.mediaItemUrl)
      ? {
          url: seo.opengraphImage.mediaItemUrl,
          alt: seo.opengraphImage.altText,
        }
      : undefined;
  const twitterImage: MetadataImage | undefined = present(image?.url)
    ? image
    : present(seo?.twitterImage?.mediaItemUrl)
      ? {
          url: seo.twitterImage.mediaItemUrl,
          alt: seo.twitterImage.altText,
        }
      : ogImage;

  const openGraphBase = {
    title: seo?.opengraphTitle || title,
    description: seo?.opengraphDescription || description,
    url: path,
    siteName: seo?.opengraphSiteName || SITE_NAME,
    locale: "sv_SE",
    images: present(ogImage?.url)
      ? [{ url: ogImage.url, alt: ogImage.alt ?? undefined }]
      : undefined,
  };

  return {
    title,
    description,
    alternates: { canonical: path, types: FEED_ALTERNATES },
    authors: article?.authors?.map((author) => ({
      name: author.name ?? undefined,
      url: author.url,
    })),
    openGraph:
      type === "article"
        ? {
            ...openGraphBase,
            type: "article",
            publishedTime: article?.publishedTime ?? undefined,
            modifiedTime: article?.modifiedTime ?? undefined,
            authors: article?.authors?.map((author) => author.url),
          }
        : { ...openGraphBase, type },
    twitter: {
      card: present(twitterImage?.url) ? "summary_large_image" : "summary",
      title: seo?.twitterTitle || openGraphBase.title,
      description: seo?.twitterDescription || openGraphBase.description,
      images: present(twitterImage?.url) ? [twitterImage.url] : undefined,
    },
  };
}
