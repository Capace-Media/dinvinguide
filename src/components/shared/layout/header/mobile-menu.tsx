"use client";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Props = {
  menuItems: {
    label: string;
    uri: string;
    id?: string;
  }[];
};

const PANEL_ID = "mobile-menu-panel";

export default function MobileMenu({ menuItems }: Props) {
  const pathname = usePathname();
  // The menu is open for the page it was opened on. Going to another page makes
  // `isOpen` false by itself, so nothing has to reset it.
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const isOpen = openOnPath === pathname;
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Escape closes the menu from wherever the focus is while it is open.
  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenOnPath(null);
      buttonRef.current?.focus();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={PANEL_ID}
        onClick={() => setOpenOnPath(isOpen ? null : pathname)}
        className={cn(
          buttonVariants({ variant: "ghost", size: "icon-lg" }),
          "cursor-pointer",
        )}
      >
        <div className="relative size-6">
          <span
            className={`absolute left-0 block h-0.5 w-6 bg-foreground transition-all duration-300 ${
              isOpen ? "top-2.5 rotate-45" : "top-1"
            }`}
          ></span>
          <span
            className={`absolute top-2.5 left-0 block h-0.5 w-6 bg-foreground transition-all duration-300 ${
              isOpen ? "opacity-0" : "opacity-100"
            }`}
          ></span>
          <span
            className={`absolute left-0 block h-0.5 w-6 bg-foreground transition-all duration-300 ${
              isOpen ? "top-2.5 -rotate-45" : "top-4"
            }`}
          ></span>
        </div>
        <span className="sr-only">
          {isOpen ? "Stäng menyn" : "Öppna menyn"}
        </span>
      </button>
      {/* The panel sits in the header's <nav>, which is `absolute` or `fixed`,
          so `top-full` keeps it under the header also after the page scrolled. */}
      <div
        id={PANEL_ID}
        hidden={!isOpen}
        className="absolute top-full left-0 z-50 -mt-2 h-screen w-full animate-in border bg-white/90 p-4 shadow-sm backdrop-blur-sm duration-100 fade-in-0 slide-in-from-top-2"
      >
        <ul className="flex flex-col gap-4">
          {menuItems.map((item) => (
            <li key={item.id || item.label}>
              <Link
                className="text-2xl hover:underline"
                href={item.uri}
                aria-label={`Gå till ${item.label} sidan`}
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li>
            <Link
              className="flex items-center gap-2 text-2xl hover:underline"
              href="/sok"
              aria-label="gå till sök sidan"
            >
              <SearchIcon /> Sök
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
