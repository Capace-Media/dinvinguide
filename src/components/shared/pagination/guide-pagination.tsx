import { ContentCard } from "@/components/shared/content-card";

interface PaginationForGuidesProps {
  promise: any;
  idString: any;
  page?: any;
  uri: string;
}

export default function PaginationForGuides({
  promise,
  idString,
  uri,
}: PaginationForGuidesProps) {
  return (
    <ul id={idString} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {promise?.map((item: any) => (
        <ContentCard
          key={item?.node?.id}
          href={`${uri}/${item?.node?.slug}`}
          title={item?.node?.title ?? ""}
          image={item?.node?.featuredImage?.node}
        />
      ))}
    </ul>
  );
}
