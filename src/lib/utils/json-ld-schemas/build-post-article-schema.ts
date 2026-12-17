import {
  authorPersonId,
  authorProfileUrl,
} from "@/lib/utils/seo/schema/build-profile-schema";
import { SITE_LOGO_URL } from "@/lib/utils/seo/schema/build-site-schema";
import generateArticleSchema from "./generate-article-schema";

// The fields of a published or preview post that the Article schema reads.
// Preview posts have no `seo`.
type PostForArticleSchema = {
  title?: string | null;
  modifiedGmt?: string | null;
  acf_posts?: { ingress?: string | null } | null;
  featuredImage?: { node?: { mediaItemUrl?: string | null } | null } | null;
  author?: { name?: string | null; username?: string | null } | null;
  seo?: { opengraphModifiedTime?: string | null } | null;
};

export function buildPostArticleSchema(
  post: PostForArticleSchema | null,
  url: string,
  baseUrl: string,
) {
  if (!post) return null;

  const username = post.author?.username;

  return generateArticleSchema({
    title: post.title,
    description: post.acf_posts?.ingress,
    url,
    images: [post.featuredImage?.node?.mediaItemUrl],
    // `modifiedGmt` is an alias for `dateGmt` in the post query, so it is the publish date.
    datePublished: post.modifiedGmt,
    dateModified: post.seo?.opengraphModifiedTime,
    authorName: post.author?.name,
    authorId: username ? authorPersonId(baseUrl, username) : null,
    authorUrl: username ? authorProfileUrl(baseUrl, username) : null,
    publisherName: "DinVinguide.se",
    publisherLogo: SITE_LOGO_URL,
    articleBody: post.acf_posts?.ingress,
  });
}
