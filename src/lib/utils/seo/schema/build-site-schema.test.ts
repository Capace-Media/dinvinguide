import { describe, expect, it } from "vitest";
import { buildSiteSchema } from "./build-site-schema";

const BASE = "https://dinvinguide.se";

describe("buildSiteSchema", () => {
  const [organization, website] = buildSiteSchema(BASE);

  it("describes the publisher as an Organization with a logo and profiles", () => {
    expect(organization).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${BASE}/#organization`,
      name: "DinVinguide.se",
      url: BASE,
      logo: { "@type": "ImageObject" },
    });
    expect(organization).toHaveProperty("sameAs", [
      "https://www.instagram.com/dinvinguide.se/",
      "https://www.facebook.com/dinvinguide",
    ]);
  });

  it("describes the site as a Swedish WebSite published by the Organization", () => {
    expect(website).toMatchObject({
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${BASE}/#website`,
      name: "DinVinguide.se",
      url: BASE,
      inLanguage: "sv-SE",
      publisher: { "@id": `${BASE}/#organization` },
    });
  });

  it("does not offer a site search action, since /sok is noindex", () => {
    expect(website).not.toHaveProperty("potentialAction");
  });

  it("builds every URL from the base URL it is given", () => {
    const [org, site] = buildSiteSchema("http://localhost:3000");

    expect(org).toMatchObject({ url: "http://localhost:3000" });
    expect(site).toMatchObject({
      "@id": "http://localhost:3000/#website",
      publisher: { "@id": "http://localhost:3000/#organization" },
    });
  });
});
