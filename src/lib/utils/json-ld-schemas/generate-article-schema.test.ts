import { describe, expect, it } from "vitest";
import generateArticleSchema from "./generate-article-schema";

const article = {
  title: "Chablisskolan – Petit Chablis",
  description: "Om Petit Chablis",
  url: "https://dinvinguide.se/skribenter/anders/chablisskolan-petit-chablis",
  images: ["https://cloud.dinvinguide.se/img.jpg"],
  datePublished: "2021-04-06T05:17:55",
  authorName: "Anders Levander",
  publisherName: "DinVinguide.se",
};

describe("generateArticleSchema", () => {
  it("returns an object, so the page can serialize it once", () => {
    const schema = generateArticleSchema(article);

    expect(typeof schema).toBe("object");
    expect(schema).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "Chablisskolan – Petit Chablis",
      url: "https://dinvinguide.se/skribenter/anders/chablisskolan-petit-chablis",
      author: { "@type": "Person", name: "Anders Levander" },
    });
  });

  it("uses the publish date as the modified date when there is none", () => {
    expect(generateArticleSchema(article)).toMatchObject({
      dateModified: "2021-04-06T05:17:55",
    });
  });

  it("leaves out fields that have no value", () => {
    const schema = generateArticleSchema({ ...article, articleBody: null });

    expect(schema).not.toHaveProperty("articleBody");
  });

  it.each(["title", "description", "url", "datePublished", "authorName"])(
    "returns null when %s is missing",
    (field) => {
      expect(generateArticleSchema({ ...article, [field]: null })).toBeNull();
    },
  );
});
