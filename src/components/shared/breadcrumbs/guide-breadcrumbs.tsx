import Link from "next/link";
import { Fragment } from "react";
import JsonLd from "@/components/shared/json-ld";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  buildBreadcrumbSchema,
  type Crumb,
} from "@/lib/utils/seo/schema/build-breadcrumb-schema";

type GuideBreadcrumbsProps = {
  crumbs: readonly Crumb[];
  // Skip the page-width wrapper when the page already provides its own.
  bare?: boolean;
};

// Visible trail plus the matching `BreadcrumbList` JSON-LD, so Google can
// show it in the search result.
export default function GuideBreadcrumbs({
  crumbs,
  bare = false,
}: GuideBreadcrumbsProps) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";

  const nav = (
    <Breadcrumb aria-label="Brödsmulor">
      <BreadcrumbList>
        {crumbs.map((crumb, index) => (
          <Fragment key={crumb.path}>
            {index > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem>
              {index < crumbs.length - 1 ? (
                <BreadcrumbLink
                  className="text-brand-secondary hover:text-brand-secondary hover:underline"
                  render={<Link href={crumb.path} />}
                >
                  {crumb.name}
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage className="text-brand-dark">
                  {crumb.name}
                </BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );

  return (
    <>
      <JsonLd
        json={buildBreadcrumbSchema(crumbs, baseUrl)}
        id="breadcrumb-schema"
      />
      {bare ? nav : <div className="layout bg-white pt-6">{nav}</div>}
    </>
  );
}
