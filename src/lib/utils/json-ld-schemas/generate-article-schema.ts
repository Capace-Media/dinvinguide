import type { Article, WithContext } from "schema-dts";

type ArticleSchemaProps = {
  title?: string | null;
  description?: string | null;
  // The page's own absolute URL, not the WordPress `uri`, which redirects.
  url?: string | null;
  images?: readonly (string | null | undefined)[];
  datePublished?: string | null;
  dateModified?: string | null;
  authorName?: string | null;
  publisherName?: string;
  publisherLogo?: string;

  articleBody?: string | null;
};

// Returns the schema as an object. Serialize it once, with `JsonLd`.
export default function generateArticleSchema({
  title,
  description,
  url,
  images,
  datePublished,
  dateModified,
  authorName,
  publisherName,
  publisherLogo,
  articleBody,
}: ArticleSchemaProps): WithContext<Article> | null {
  if (!title || !description || !url || !datePublished || !authorName) {
    return null;
  }

  const image = images?.filter((src): src is string => Boolean(src));

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    ...(image?.length ? { image } : {}),
    url,
    datePublished,
    dateModified: dateModified || datePublished,
    author: {
      "@type": "Person",
      name: authorName,
    },
    publisher: {
      "@type": "Organization",
      name: publisherName,
      logo: {
        "@type": "ImageObject",
        url: publisherLogo,
      },
    },
    ...(articleBody ? { articleBody } : {}),
  };
}
