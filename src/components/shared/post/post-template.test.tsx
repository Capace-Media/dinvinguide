import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import GuideBreadcrumbs from "@/components/shared/breadcrumbs/guide-breadcrumbs";
import { articleTrail } from "@/lib/utils/seo/schema/build-breadcrumb-schema";
import PostTemplate, { type PostTemplatePost } from "./post-template";

// The generated icon files are `.js` files containing JSX, which Vitest does
// not transform.
vi.mock("@/components/icons", () => ({
  Biggermail: () => null,
  Facebook: () => null,
  Instagram: () => null,
  ArrowRight: () => null,
  DvLogoWhiteMini: () => null,
}));

const post = {
  title: "Jeanmaire – Champagne med rötter i Côte des Blancs",
  modifiedGmt: "2026-11-30T10:00:00",
  acf_posts: {
    ingress: "En kort ingress",
    sektioner: [
      {
        fieldGroupName: "Post_AcfPosts_Sektioner_Brodtext",
        text: "<p>Brödtext som Google och AI-sökning måste kunna läsa.</p>",
      },
      {
        fieldGroupName: "Post_AcfPosts_Sektioner_Citat",
        text: "Ett citat ur artikeln",
      },
      {
        fieldGroupName: "Post_AcfPosts_Sektioner_Faktalada",
        text: "<p>Fakta om huset</p>",
      },
    ],
  },
  author: { name: "Fredrik Schelin", slug: "fredrikschelin" },
} as unknown as PostTemplatePost;

// `renderToStaticMarkup` is the server render: what a crawler that does not
// run JavaScript receives.
describe("PostTemplate server render", () => {
  it("includes every article body block in the server HTML", () => {
    const html = renderToStaticMarkup(<PostTemplate post={post} />);

    expect(html).toContain(
      "Brödtext som Google och AI-sökning måste kunna läsa.",
    );
    expect(html).toContain("Ett citat ur artikeln");
    expect(html).toContain("Fakta om huset");
  });

  it("keeps the heading and intro in the server HTML", () => {
    const html = renderToStaticMarkup(<PostTemplate post={post} />);

    expect(html).toContain("Champagne med rötter i Côte des Blancs");
    expect(html).toContain("En kort ingress");
  });

  it("renders exactly one h1, also when the post has content and old content", () => {
    const withBody = {
      ...post,
      content: "<p>Innehåll från WordPress</p>",
      acf_oldcontent: { oldContentAcf: "<p>Gammalt innehåll</p>" },
    } as unknown as PostTemplatePost;
    const html = renderToStaticMarkup(<PostTemplate post={withBody} />);

    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toContain("Innehåll från WordPress");
    expect(html).toContain("Gammalt innehåll");
  });

  it("uses the WordPress alt text for the featured image, not the title", () => {
    const withImage = {
      ...post,
      featuredImage: {
        node: {
          mediaItemUrl:
            "https://cloud.dinvinguide.se/wp-content/uploads/jeanmaire.jpg",
          altText: "Vingårdar i Côte des Blancs",
        },
      },
    } as unknown as PostTemplatePost;
    const html = renderToStaticMarkup(<PostTemplate post={withImage} />);

    expect(html).toContain('alt="Vingårdar i Côte des Blancs"');
  });

  it("gives a featured image without alt text an empty alt, not the title", () => {
    const withImage = {
      ...post,
      featuredImage: {
        node: {
          mediaItemUrl:
            "https://cloud.dinvinguide.se/wp-content/uploads/jeanmaire.jpg",
          altText: "",
        },
      },
    } as unknown as PostTemplatePost;
    const html = renderToStaticMarkup(<PostTemplate post={withImage} />);

    expect(html).toContain('alt=""');
    expect(html).not.toContain(`alt="${post?.title}"`);
  });

  it("uses the WordPress alt text for image blocks and leaves a missing one empty", () => {
    const image = (altText: string | null) => ({
      altText,
      mediaItemUrl: "https://cloud.dinvinguide.se/wp-content/uploads/bild.jpg",
      mediaDetails: { width: 1200, height: 800 },
    });
    const withBlocks = {
      ...post,
      acf_posts: {
        sektioner: [
          {
            fieldGroupName: "Post_AcfPosts_Sektioner_StorBild",
            img: image("Kalkstenskällare i Avize"),
          },
          {
            fieldGroupName: "Post_AcfPosts_Sektioner_Mellanbild",
            img: image(null),
          },
        ],
      },
    } as unknown as PostTemplatePost;
    const html = renderToStaticMarkup(<PostTemplate post={withBlocks} />);

    expect(html).toContain('alt="Kalkstenskällare i Avize"');
    expect(html).toContain('alt=""');
    expect(html).not.toContain("Bild från DinVinGuide");
  });

  it("shows one breadcrumb trail with its BreadcrumbList schema", () => {
    const trail = articleTrail({
      authorName: "Fredrik Schelin",
      authorSlug: "fredrikschelin",
      title: post?.title ?? "",
      path: "/skribenter/fredrikschelin/jeanmaire",
    });
    const html = renderToStaticMarkup(
      <PostTemplate
        post={post}
        breadcrumbs={<GuideBreadcrumbs crumbs={trail} />}
      />,
    );

    expect(html.match(/aria-label="Brödsmulor"/g)).toHaveLength(1);
    expect(html).toContain('href="/skribenter/fredrikschelin"');
    const schema = html.match(
      /<script[^>]*id="breadcrumb-schema"[^>]*>(.*?)<\/script>/,
    );
    expect(JSON.parse(schema?.[1] ?? "{}")).toMatchObject({
      "@type": "BreadcrumbList",
    });
    // The old hand-written trail used a lowercase "skribenter" link text.
    expect(html).not.toContain(">skribenter<");
  });
});
