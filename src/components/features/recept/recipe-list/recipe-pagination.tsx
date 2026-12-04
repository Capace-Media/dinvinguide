"use client";
import { scrollToPosts } from "@/lib/utils/scroll-to-posts";
import { useEffect } from "react";
import { ContentCard } from "@/components/shared/content-card";

interface RecipePaginationProps {
  data: any[];
  idString?: string;
}

export default function RecipePagination({
  data,
  idString,
}: RecipePaginationProps) {
  useEffect(() => {
    if (idString && data) {
      scrollToPosts(idString);
    }
  }, [data, idString]);
  return (
    <div className="layout contain bg-white">
      <ul id={idString} className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {data?.map(({ node }: any) => (
          <ContentCard
            key={node?.id}
            href={`/recept/${node?.slug}`}
            title={node?.title ?? ""}
            label={node?.acf_recipe?.skrivetAv?.[0]?.name ?? "DinVinguide"}
            image={node?.featuredImage?.node}
            headingLevel="h2"
          />
        ))}
      </ul>
    </div>
  );
}
