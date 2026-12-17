import Line from "@/components/shared/line";
import { cardImageAlt } from "@/lib/utils/card-image-alt";
import handleParse from "@/lib/utils/handle-parse";
import prettyDate from "@/lib/utils/pretty-date";
import Image from "next/image";
import type { ReactNode } from "react";
import type { BlockSection } from "@/components/shared/post/blocks/block-types";
import Blocks from "@/components/shared/post/blocks/post-blocks";
import Aside, { type PostAuthor, type RelatedPost } from "./post-aside";

type PostSection = Omit<BlockSection, "fieldGroupName"> & {
  readonly fieldGroupName?: string | null;
};

// Structural on purpose: rendered for pages, posts, draft previews and wine
// atlas pages, each with its own codegen type.
export interface PostTemplatePost {
  title?: string | null;
  uri?: string | null;
  modifiedGmt?: string | null;
  content?: string | null;
  featuredImage?: {
    node?: { mediaItemUrl?: string | null; altText?: string | null } | null;
  } | null;
  author?: PostAuthor | AuthorEdge | null;
  acf_posts?: {
    ingress?: string | null;
    sektioner?: readonly (PostSection | null)[] | null;
    lasMer?: readonly (RelatedPost | null)[] | null;
  } | null;
  acf_oldcontent?: { oldContentAcf?: string | null } | null;
}

interface AuthorEdge {
  node?: PostAuthor | null;
}

interface PostTemplateProps {
  post: PostTemplatePost | null;
  // The trail above the title, with its BreadcrumbList schema.
  breadcrumbs?: ReactNode;
}

const isAuthorEdge = (author: PostAuthor | AuthorEdge): author is AuthorEdge =>
  "node" in author;

const hasFieldGroupName = (
  section: PostSection | null,
): section is BlockSection => typeof section?.fieldGroupName === "string";

export default function PostTemplate({ post, breadcrumbs }: PostTemplateProps) {
  // Routes either pass the WPGraphQL `author { node }` edge or an already
  // flattened author.
  const author = !post?.author
    ? null
    : isAuthorEdge(post.author)
      ? post.author.node
      : post.author;
  const sections = post?.acf_posts?.sektioner?.filter(hasFieldGroupName);

  return (
    <article className="gap-10 pt-10 lg:grid lg:grid-cols-5">
      <Line />
      <div className="lg:col-span-3">
        <div className="flex flex-col justify-between gap-4 lg:flex-row">
          {breadcrumbs}
          <time
            className="shrink-0 text-[14px] whitespace-nowrap"
            dateTime={post?.modifiedGmt ?? undefined}
          >
            {prettyDate(post?.modifiedGmt)}
          </time>
        </div>

        <div className="pt-10 text-brand-dark">
          <h1 className="pb-5 font-sub">{post?.title}</h1>
          {post?.acf_posts?.ingress && (
            <div className="pb-3 text-[14px] italic">
              {handleParse(post.acf_posts.ingress)}
            </div>
          )}
          {post?.featuredImage?.node?.mediaItemUrl && (
            <div className="relative h-80.5 w-full py-10 lg:h-138.75">
              <Image
                src={post?.featuredImage?.node?.mediaItemUrl}
                // The h1 sits right above, so an alt text that repeats it is dropped.
                alt={cardImageAlt(post.featuredImage.node.altText, post.title)}
                fill
                style={{
                  objectFit: "cover",
                }}
                sizes="(min-width: 1880px) 954px, (min-width: 1040px) calc(53.9vw - 49px), (min-width: 780px) calc(100vw - 88px), calc(100vw - 32px)"
              />
            </div>
          )}
        </div>
        {sections && <Blocks blocks={sections} />}
        {post?.content && <div>{handleParse(post.content)}</div>}
        {post?.acf_oldcontent?.oldContentAcf && (
          <div>{handleParse(post.acf_oldcontent.oldContentAcf)}</div>
        )}
      </div>
      <Aside author={author} related={post?.acf_posts?.lasMer} />
    </article>
  );
}
