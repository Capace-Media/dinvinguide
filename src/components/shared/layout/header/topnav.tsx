import {
  BcTopNav,
  DarkBcLogo,
  DarkDlLogo,
  DinSpritguideDark,
  DinSpritguideWhite,
  DlTopNav,
} from "@/components/icons";
import ThemedIcon from "@/components/shared/layout/themed-icon";
import Link from "next/link";

// The divider is a left border. On mobile the third link wraps to its own
// row, so it has no divider there.
const ITEM_CLASS =
  "border-l border-border pl-3 first:border-l-0 first:pl-0 group-has-[[data-drink-list]]/site:border-[#333333c4] max-md:last:border-l-0 max-md:last:pl-0";

export default function TopNav() {
  return (
    <nav
      aria-label="Partner-sajter"
      className="flex items-center justify-center bg-brand-primary text-white group-has-[[data-drink-list]]/site:bg-brand-dl group-has-[[data-drink-list]]/site:text-[#333]"
    >
      <ul className="flex w-[400px] flex-wrap items-center justify-center gap-3 px-2 py-3 md:w-full md:flex-nowrap">
        <li className={ITEM_CLASS}>
          <a
            href="https://bestchampagne.se/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Besök BestChampagne.se"
          >
            <ThemedIcon light={BcTopNav} dark={DarkBcLogo} />
          </a>
        </li>
        <li className={ITEM_CLASS}>
          <Link href="/dryckeslistan" aria-label="Gå till DryckesListan">
            <ThemedIcon light={DlTopNav} dark={DarkDlLogo} />
          </Link>
        </li>
        <li className={ITEM_CLASS}>
          <a
            href="https://www.dinspritguide.se/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Gå till dinspritguide.se"
          >
            <ThemedIcon light={DinSpritguideWhite} dark={DinSpritguideDark} />
          </a>
        </li>
      </ul>
    </nav>
  );
}
