import handleParse from "@/lib/utils/handle-parse";

export default function Faktalada({ content }: any) {
  if (!content.text) {
    return null;
  }

  return (
    <section className="drop-cap py-8">{handleParse(content.text)}</section>
  );
}
