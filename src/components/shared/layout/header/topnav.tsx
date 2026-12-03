"use client";

import {
  BcTopNav,
  DarkBcLogo,
  DarkDlLogo,
  DinSpritguideDark,
  DinSpritguideWhite,
  DlTopNav,
} from "@/components/icons";
import useRouteStyle from "@/hooks/use-route-style";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function TopNav() {
  const isDL = useRouteStyle();

  // The divider is a left border. On mobile the third link wraps to its own
  // row, so it has no divider there.
  const item = cn(
    "border-l pl-3 first:border-l-0 first:pl-0 max-md:last:border-l-0 max-md:last:pl-0",
    isDL ? "border-[#333333c4]" : "border-border",
  );

  return (
    <nav
      aria-label="Partner-sajter"
      className={cn(
        "flex items-center justify-center",
        isDL ? "bg-brand-dl text-[#333]" : "bg-brand-primary text-white",
      )}
    >
      <ul className="flex w-[400px] flex-wrap items-center justify-center gap-3 px-2 py-3 md:w-full md:flex-nowrap">
        <li className={item}>
          <a
            href="https://bestchampagne.se/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Besök BestChampagne.se"
          >
            {isDL ? <DarkBcLogo /> : <BcTopNav />}
          </a>
        </li>
        <li className={item}>
          <Link href="/dryckeslistan" aria-label="Gå till DryckesListan">
            {isDL ? <DarkDlLogo /> : <DlTopNav />}
          </Link>
        </li>
        <li className={item}>
          <a
            href="https://www.dinspritguide.se/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Gå till dinspritguide.se"
          >
            {isDL ? <DinSpritguideDark /> : <DinSpritguideWhite />}
          </a>
        </li>
      </ul>
    </nav>
  );
}
