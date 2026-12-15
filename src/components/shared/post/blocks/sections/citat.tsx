import handleParse from "@/lib/utils/handle-parse";
import type { BlockProps } from "../block-types";

export default function Citat({ content }: BlockProps) {
  if (!content?.text) {
    return null;
  }

  return (
    <section className="py-8">
      <blockquote className="font-sub text-[27px]">
        {handleParse(content?.text, undefined, true)}
      </blockquote>
    </section>
  );
}
