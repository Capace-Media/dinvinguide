import handleParse from "@/lib/utils/handle-parse";

interface CitatProps {
  content: any;
}

export default function Citat({ content }: CitatProps) {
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
