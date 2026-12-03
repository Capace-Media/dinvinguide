"use client";

import {
  BcTopNav,
  DarkBcLogo,
  DarkDlLogo,
  DinSpritguideDark,
  DinSpritguideWhite,
  DlTopNav,
} from "@/components/icons";
import { Separator } from "@/components/ui/separator";
import useRouteStyle from "@/hooks/use-route-style";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Fragment } from "react";

const NAV_ITEMS = [
  {
    id: "bestchampagne",
    href: "https://bestchampagne.se/",
    external: true,
    ariaLabel: "Besök BestChampagne.se",
    lightIcon: BcTopNav,
    darkIcon: DarkBcLogo,
  },
  {
    id: "dryckeslistan",
    href: "/dryckeslistan",
    external: false,
    ariaLabel: "Gå till DryckesListan",
    lightIcon: DlTopNav,
    darkIcon: DarkDlLogo,
  },
  {
    id: "dinspritguide",
    href: "https://www.dinspritguide.se/",
    external: true,
    ariaLabel: "Gå till dinspritguide.se",
    lightIcon: DinSpritguideWhite,
    darkIcon: DinSpritguideDark,
  },
] as const;

export default function TopNav() {
  const isDL = useRouteStyle();

  return (
    <nav
      aria-label="Partner-sajter"
      className={cn(
        "flex items-center justify-center",
        isDL ? "bg-brand-dl text-[#333]" : "bg-brand-primary text-white",
      )}
    >
      <ul className="flex w-[400px] flex-wrap items-center justify-center gap-3 px-2 py-3 md:w-full md:flex-nowrap">
        {NAV_ITEMS.map((item, index) => {
          const Icon = isDL ? item.darkIcon : item.lightIcon;
          const isLast = index === NAV_ITEMS.length - 1;
          const nextToLast = index === NAV_ITEMS.length - 2;

          return (
            <Fragment key={item.id}>
              <li>
                {item.external ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.ariaLabel}
                  >
                    <Icon />
                  </a>
                ) : (
                  <Link href={item.href} aria-label={item.ariaLabel}>
                    <Icon />
                  </Link>
                )}
              </li>
              {/* A list may only contain `li`, so the divider gets its own. */}
              {!isLast && (
                <li
                  aria-hidden="true"
                  className={nextToLast ? "hidden md:block" : undefined}
                >
                  <Separator
                    orientation="vertical"
                    className={cn(
                      "data-[orientation=vertical]:h-5",
                      isDL ? "bg-[#333333c4]" : "",
                    )}
                  />
                </li>
              )}
            </Fragment>
          );
        })}
      </ul>
    </nav>
  );
}
