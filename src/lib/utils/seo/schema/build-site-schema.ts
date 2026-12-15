import type { Organization, WebSite, WithContext } from "schema-dts";

export const SITE_NAME = "DinVinguide.se";
export const SITE_LOGO_URL =
  "https://media.dinvinguide.se/wp-content/uploads/2023/12/DinVinguidesLogo.png";

// The profiles linked from the footer.
const SOCIAL_PROFILES = [
  "https://www.instagram.com/dinvinguide.se/",
  "https://www.facebook.com/dinvinguide",
] as const;

/**
 * `Organization` and `WebSite` for the whole site, rendered once in the root
 * layout. The two point at each other with `@id`, so other schemas can refer
 * to the publisher by `{ "@id": `${baseUrl}/#organization` }`. There is no
 * `SearchAction`: `/sok` is `noindex`.
 */
export function buildSiteSchema(
  baseUrl: string,
): [WithContext<Organization>, WithContext<WebSite>] {
  const organizationId = `${baseUrl}/#organization`;

  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": organizationId,
      name: SITE_NAME,
      url: baseUrl,
      logo: { "@type": "ImageObject", url: SITE_LOGO_URL },
      sameAs: [...SOCIAL_PROFILES],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${baseUrl}/#website`,
      name: SITE_NAME,
      url: baseUrl,
      inLanguage: "sv-SE",
      publisher: { "@id": organizationId },
    },
  ];
}
