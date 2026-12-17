import { describe, expect, it } from "vitest";
import { authorPersonId, buildProfileSchema } from "./build-profile-schema";

const BASE = "https://dinvinguide.se";

const author = {
  username: "fredrikschelin",
  name: "Fredrik Schelin",
  seo: {
    metaDesc: "Yoast-beskrivning",
    social: {
      facebook: "https://www.facebook.com/fredrikschelin",
      instagram: "https://instagram.com/schelinfredrik/",
      linkedIn: "",
      twitter: "",
    },
  },
  acf_user: {
    extratitel: "Vinskribent, författare och champagnekännare",
    kortBeskrivning: "En av Sveriges ledande vinexperter.",
    facebook: "https://www.facebook.com/fredrikschelin",
    instagram: "https://instagram.com/schelinfredrik/",
    twitter: null,
    bild: { mediaItemUrl: "https://cloud.dinvinguide.se/fredrik.jpg" },
  },
};

describe("buildProfileSchema", () => {
  it("describes the author page as a ProfilePage on the site", () => {
    expect(buildProfileSchema(author, BASE)).toMatchObject({
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "@id": `${BASE}/skribenter/fredrikschelin`,
      url: `${BASE}/skribenter/fredrikschelin`,
      inLanguage: "sv-SE",
      isPartOf: { "@id": `${BASE}/#website` },
    });
  });

  it("makes the author a Person who works for the Organization", () => {
    expect(buildProfileSchema(author, BASE)?.mainEntity).toEqual({
      "@type": "Person",
      "@id": `${BASE}/skribenter/fredrikschelin#person`,
      name: "Fredrik Schelin",
      url: `${BASE}/skribenter/fredrikschelin`,
      description: "En av Sveriges ledande vinexperter.",
      jobTitle: "Vinskribent, författare och champagnekännare",
      image: "https://cloud.dinvinguide.se/fredrik.jpg",
      sameAs: [
        "https://www.facebook.com/fredrikschelin",
        "https://instagram.com/schelinfredrik/",
      ],
      worksFor: { "@id": `${BASE}/#organization` },
    });
  });

  it("uses the same Person @id as authorPersonId, for the Article author", () => {
    expect(buildProfileSchema(author, BASE)?.mainEntity).toMatchObject({
      "@id": authorPersonId(BASE, "fredrikschelin"),
    });
  });

  it("falls back to the Yoast description when there is no short one", () => {
    const schema = buildProfileSchema(
      { ...author, acf_user: { ...author.acf_user, kortBeskrivning: " " } },
      BASE,
    );

    expect(schema?.mainEntity).toMatchObject({
      description: "Yoast-beskrivning",
    });
  });

  it("leaves out empty fields and links that are not URLs", () => {
    const schema = buildProfileSchema(
      {
        username: "anders",
        name: "Anders Levander",
        seo: { metaDesc: "", social: { twitter: "@anders", youTube: "" } },
        acf_user: { extratitel: null, bild: null },
      },
      BASE,
    );
    const person = schema?.mainEntity;

    expect(person).not.toHaveProperty("description");
    expect(person).not.toHaveProperty("jobTitle");
    expect(person).not.toHaveProperty("image");
    expect(person).not.toHaveProperty("sameAs");
  });

  it("never includes the email address", () => {
    const withEmail = {
      ...author,
      acf_user: { ...author.acf_user, email: "fredrik@example.com" },
    };

    expect(JSON.stringify(buildProfileSchema(withEmail, BASE))).not.toContain(
      "fredrik@example.com",
    );
  });

  it.each([
    ["there is no author", null],
    ["the username is missing", { ...author, username: null }],
    ["the name is blank", { ...author, name: "  " }],
  ])("returns null when %s", (_case, input) => {
    expect(buildProfileSchema(input, BASE)).toBeNull();
  });
});
