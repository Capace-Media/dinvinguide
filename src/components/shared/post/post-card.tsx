import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight, DvLogoWhiteMini } from "@/components/icons";

import { Badge } from "@/components/ui/badge";
import Overlay from "@/components/shared/overlay";
import PrettyDate from "@/lib/utils/pretty-date";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PostCardFieldsFragment } from "@/lib/wp/gql/graphql";

export function PostCardSkeleton() {
  return (
    <li>
      <Card className="gap-1 border-none p-3 pt-0">
        <CardHeader className="relative h-45 overflow-hidden p-0">
          <Skeleton className="h-full w-full rounded-lg" />
          <Skeleton className="absolute top-2 right-2 h-6 w-24 rounded-full" />
        </CardHeader>
        <CardContent className="flex h-41.25 flex-col justify-between p-0">
          <div className="space-y-2 pt-1">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-3.5 w-24" />
            <div className="space-y-1.5 pt-1">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-2/3" />
            </div>
          </div>
          <Skeleton className="h-4 w-36" />
        </CardContent>
      </Card>
    </li>
  );
}

// Pages (from "läs mer" and Vinskolan) have no author slug, so they link by `uri`.
export type PostCardPost = Omit<PostCardFieldsFragment, "author"> & {
  uri?: string | null;
  author?: {
    node: { name?: string | null; slug?: string | null };
  } | null;
};

// Hovering the card underlines the title and CTA. Hovering the author link
// turns that off, so only one target looks active at a time.
const CARD_HOVER_UNDERLINE =
  "group-hover/card:underline group-has-[[data-author-link]:hover]/card:no-underline";

export default function PostCard({ post }: { post: PostCardPost }) {
  const image = post.featuredImage?.node;
  const author = post.author?.node;
  const articleUrl = author?.slug
    ? `/skribenter/${author.slug}/${post.slug}`
    : (post.uri ?? "");

  // DOM order is title first (reading and heading navigation), `order-*`
  // keeps the image on top visually.
  return (
    <li>
      <article>
        <Card className="group/card relative gap-1 border-none p-3 pt-0 shadow-md transition-all duration-300 hover:shadow-lg has-[[data-author-link]:hover]:shadow-md has-[[data-card-link]:focus-visible]:ring-2 has-[[data-card-link]:focus-visible]:ring-brand-secondary has-[[data-card-link]:focus-visible]:ring-offset-2 md:shadow-none">
          <CardContent className="order-2 flex h-41.5 flex-col justify-between p-0">
            <div>
              <div className="mb-1">
                {post.modifiedGmt && (
                  <time
                    dateTime={post.modifiedGmt}
                    className="text-xs text-muted-foreground/60"
                  >
                    {PrettyDate(post.modifiedGmt)}
                  </time>
                )}
                <h3 className="line-clamp-2 text-xl font-bold">
                  {/* The ::after layer stretches this link over the whole card. */}
                  <Link
                    href={articleUrl}
                    data-card-link
                    className={cn(
                      // z-1: the image comes later in the DOM and is positioned,
                      // so without it the image would paint over this layer.
                      "outline-none after:absolute after:inset-0 after:z-1 after:content-['']",
                      CARD_HOVER_UNDERLINE,
                    )}
                  >
                    {post.title}
                  </Link>
                </h3>
              </div>
              {post.acf_posts?.ingress && (
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {post.acf_posts.ingress}
                </p>
              )}
            </div>

            {/* Visual cue only: the title link is the accessible target. */}
            <span
              aria-hidden="true"
              className={cn(
                "hidden text-brand-secondary md:flex md:items-center md:gap-3",
                CARD_HOVER_UNDERLINE,
              )}
            >
              <span>Läs hela artikeln</span>
              <ArrowRight className="motion-safe:transition-transform motion-safe:group-hover/card:translate-x-1 motion-safe:group-has-[[data-author-link]:hover]/card:translate-x-0" />
            </span>
            <span
              aria-hidden="true"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "w-full md:hidden",
              )}
            >
              Läs hela artikeln
            </span>
          </CardContent>

          {author?.slug && (
            <Badge
              variant="link"
              data-author-link
              render={<Link href={`/skribenter/${author.slug}`} />}
              className="absolute top-2 right-5 z-10 text-[1rem] text-white underline [a&]:hover:bg-white [a&]:hover:text-brand-dark [a&]:hover:no-underline"
            >
              <span className="sr-only">Skribent: </span>
              {author.name}
            </Badge>
          )}

          <CardHeader className="relative order-1 h-45 overflow-hidden p-0">
            {image?.mediaItemUrl ? (
              <Image
                src={image.mediaItemUrl}
                // Empty alt when the editor wrote none: the title link already
                // names the card.
                alt={image.altText ?? ""}
                width={image.mediaDetails?.width ?? undefined}
                height={image.mediaDetails?.height ?? undefined}
                sizes="(max-width: 768px) 92vw, (max-width: 1024px) 45vw, (max-width: 1280px) 27vw, (max-width: 1777px) 22vw, 381px"
                className="absolute top-0 left-0 h-full w-full object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 flex h-full w-full items-center justify-center bg-linear-to-br from-brand-primary to-brand-secondary"
              >
                <DvLogoWhiteMini className="opacity-30" />
              </div>
            )}
            <Overlay direction="t" weight="light" />
          </CardHeader>
        </Card>
      </article>
    </li>
  );
}
