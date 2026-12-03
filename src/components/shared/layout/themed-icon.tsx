import type { ComponentType } from "react";
import { cn } from "@/lib/utils";

type IconComponent = ComponentType<{ className?: string }>;

// Both icons are in the HTML and CSS shows one of them. The drink list pages
// (they render an element with `data-drink-list`) use the dark icon. Choosing
// in CSS means the server-rendered page already has the right icon.
export default function ThemedIcon({
  light: Light,
  dark: Dark,
  className,
}: {
  light: IconComponent;
  dark: IconComponent;
  className?: string;
}) {
  return (
    <>
      <Light
        className={cn(className, "group-has-[[data-drink-list]]/site:hidden")}
      />
      <Dark
        className={cn(
          className,
          "hidden group-has-[[data-drink-list]]/site:inline",
        )}
      />
    </>
  );
}
