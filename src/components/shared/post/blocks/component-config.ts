import type { ComponentType } from "react";
import type { BlockProps } from "./block-types";
import Brodtext from "./sections/brodtext";
import Citat from "./sections/citat";
import ExtraPuff from "./sections/extra-puff";
import Faktalada from "./sections/faktalada";
import Mellanbild from "./sections/mellanbild";
import StorBild from "./sections/stor-bild";
import Video from "./sections/video";

// Plain imports on purpose: these render the article text, so they must be in
// the server HTML for search engines and AI crawlers. Never load them with
// `dynamic(..., { ssr: false })`.
export const componentsMap: Record<string, ComponentType<BlockProps>> = {
  Brodtext,
  Citat,
  ExtraPuff,
  Mellanbild,
  StorBild,
  Faktalada,
  Video,
};

export const extractComponentKey = (fieldGroupName: string): string => {
  return fieldGroupName?.split("_").pop() || "";
};
