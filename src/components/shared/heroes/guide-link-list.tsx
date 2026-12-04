"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { GuideLink } from "./guide-links";

// The links to the guides under a guide page's heading. The guide you are on
// is not a link, it is marked as the current page.
export default function GuideLinkList({
  links,
}: {
  links: readonly GuideLink[];
}) {
  const pathname = usePathname();

  return (
    <ul className="flex flex-wrap gap-3 pt-4">
      {links.map((link) => (
        <li
          key={link.id}
          className={`border-b-2 border-brand-primary ${link.uri === pathname ? "bg-brand-primary" : ""}`}
        >
          {link.uri === pathname ? (
            <span
              aria-current="page"
              className="inline-block px-2 text-[14px] text-white uppercase"
            >
              {link.name}
            </span>
          ) : (
            <Link
              className="text-[14px] text-brand-primary uppercase"
              href={link.uri}
            >
              {link.name}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
