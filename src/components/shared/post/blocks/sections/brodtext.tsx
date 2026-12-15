import handleParse from "@/lib/utils/handle-parse";
import type { BlockProps } from "../block-types";

export default function Brodtext({ content }: BlockProps) {
  if (!content.text) {
    return null;
  }

  return <section className="py-8">{handleParse(content.text)}</section>;
}
