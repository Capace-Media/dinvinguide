import Image from "next/image";
import type { BlockProps } from "../block-types";

export default function Mellanbild({ content }: BlockProps) {
  const img = content?.img;
  const src = img?.mediaItemUrl;
  if (!img || !src) {
    return null;
  }

  const altText = img.altText || "Bild från DinVinGuide";

  return (
    <section className="py-8">
      <Image
        src={src}
        alt={altText}
        width={img.mediaDetails?.width ?? undefined}
        height={img.mediaDetails?.height ?? undefined}
        sizes="(max-width: 1024px) 93vw, (max-width: 1790px) 50vw, 952px"
        className="h-full max-w-full object-cover"
        priority={false}
      />
    </section>
  );
}
