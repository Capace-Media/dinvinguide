import type { Person, ProfilePage, WithContext } from "schema-dts";

// The fields of a WordPress user that the profile schema reads.
export type AuthorForProfileSchema = {
  readonly username?: string | null;
  readonly name?: string | null;
  readonly seo?: {
    readonly metaDesc?: string | null;
    readonly social?: Readonly<Record<string, string | null>> | null;
  } | null;
  readonly acf_user?: {
    readonly extratitel?: string | null;
    readonly kortBeskrivning?: string | null;
    readonly facebook?: string | null;
    readonly instagram?: string | null;
    readonly twitter?: string | null;
    readonly bild?: { readonly mediaItemUrl?: string | null } | null;
  } | null;
};

export function authorProfileUrl(baseUrl: string, username: string): string {
  return `${baseUrl}/skribenter/${username}`;
}

/**
 * The `@id` of an author's `Person`, so an Article's `author` and the
 * author page describe the same person.
 */
export function authorPersonId(baseUrl: string, username: string): string {
  return `${authorProfileUrl(baseUrl, username)}#person`;
}

function isHttpUrl(value: unknown): value is string {
  return typeof value === "string" && /^https?:\/\/\S+$/.test(value.trim());
}

// Profile links from the ACF fields and Yoast, without empty values or repeats.
function profileLinks(author: AuthorForProfileSchema): string[] {
  const candidates = [
    author.acf_user?.facebook,
    author.acf_user?.instagram,
    author.acf_user?.twitter,
    ...Object.values(author.seo?.social ?? {}),
  ];

  return [...new Set(candidates.filter(isHttpUrl).map((url) => url.trim()))];
}

function text(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

/**
 * `ProfilePage` for `/skribenter/<username>`, with the author as its
 * `Person`. The person works for the site's `Organization`, by `@id`.
 * The email address is left out on purpose. Returns null without a
 * username or name.
 */
export function buildProfileSchema(
  author: AuthorForProfileSchema | null,
  baseUrl: string,
): WithContext<ProfilePage> | null {
  const username = text(author?.username);
  const name = text(author?.name);
  if (!author || !username || !name) return null;

  const url = authorProfileUrl(baseUrl, username);
  const description =
    text(author.acf_user?.kortBeskrivning) ?? text(author.seo?.metaDesc);
  const jobTitle = text(author.acf_user?.extratitel);
  const image = author.acf_user?.bild?.mediaItemUrl;
  const sameAs = profileLinks(author);

  const person: Person = {
    "@type": "Person",
    "@id": authorPersonId(baseUrl, username),
    name,
    url,
    ...(description ? { description } : {}),
    ...(jobTitle ? { jobTitle } : {}),
    ...(isHttpUrl(image) ? { image } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    worksFor: { "@id": `${baseUrl}/#organization` },
  };

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": url,
    url,
    name,
    inLanguage: "sv-SE",
    isPartOf: { "@id": `${baseUrl}/#website` },
    mainEntity: person,
  };
}
