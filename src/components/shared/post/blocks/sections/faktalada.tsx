import handleParse from "@/lib/utils/handle-parse";
import type { BlockProps } from "../block-types";

export default function Faktalada({ content }: BlockProps) {
  if (!content.text) {
    return null;
  }

  return (
    <section className="drop-cap py-8">{handleParse(content.text)}</section>
  );
}
