import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

type ContentCardProps = {
  href: string;
  title: string;
  // A small line above the title, for example the grape type or the author.
  label?: string | null;
  // The featured image as WordPress returns it.
  image?: { mediaItemUrl?: string | null; altText?: string | null } | null;
  // Under a page title (`h1`) the cards are `h2`; under a section heading
  // (`h2`) they are `h3`.
  headingLevel?: "h2" | "h3";
};

// The card of a list or a row of cards: grapes, guides and recipes. It renders
// the `<li>`, so put it in a `<ul>`.
export function ContentCard({
  href,
  title,
  label,
  image,
  headingLevel: Heading = "h3",
}: ContentCardProps) {
  return (
    <li className="group flex lg:duration-200 lg:ease-in-out lg:hover:-translate-y-1.75">
      <Link
        href={href}
        aria-label={`Läs mer om ${title}`}
        className="flex w-full flex-col"
      >
        <div className="relative h-50 w-full shrink-0 bg-[#F5F5F5]">
          {image?.mediaItemUrl && (
            <Image
              src={image.mediaItemUrl}
              alt={image.altText || `bild på ${title}`}
              fill
              sizes="(max-width: 768px) 96vw, (max-width: 1024px) 43vw, (max-width: 1790px) 21vw, 395px"
              className="rounded-t-[5px] object-cover"
            />
          )}
        </div>
        <div className="min-h-17.25 w-full flex-1 rounded-b-[10px] bg-[#F5F5F5] p-2">
          {label && <p className="text-xs">{label}</p>}
          <Heading className="line-clamp-2 text-lg md:group-hover:underline">
            {title}
          </Heading>
        </div>
      </Link>
    </li>
  );
}

export function ContentCardSkeleton() {
  return (
    <li>
      <Skeleton className="h-50 w-full rounded-b-none" />
      <div className="h-17.25 w-full rounded-b-[10px] bg-[#F5F5F5] p-2">
        <Skeleton className="h-5 w-3/4" />
      </div>
    </li>
  );
}
