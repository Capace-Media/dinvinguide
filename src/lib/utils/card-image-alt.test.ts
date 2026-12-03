import { describe, expect, it } from "vitest";
import { cardImageAlt } from "./card-image-alt";

describe("cardImageAlt", () => {
  it("keeps an alt text that describes the image", () => {
    expect(
      cardImageAlt("Flaska med svart etikett", "Château Bouscassé 2020"),
    ).toBe("Flaska med svart etikett");
  });

  it("is empty when the alt text only repeats the title", () => {
    expect(cardImageAlt("Julköttbullar", "Julköttbullar")).toBe("");
  });

  it("ignores case and extra whitespace when comparing with the title", () => {
    expect(cardImageAlt("  julköttbullar ", "Julköttbullar")).toBe("");
    expect(cardImageAlt("Griljerad  julskinka", "Griljerad julskinka")).toBe(
      "",
    );
  });

  it("is empty when there is no alt text", () => {
    expect(cardImageAlt(null, "Julköttbullar")).toBe("");
    expect(cardImageAlt(undefined, "Julköttbullar")).toBe("");
    expect(cardImageAlt("   ", "Julköttbullar")).toBe("");
  });

  it("keeps the alt text when the title is missing", () => {
    expect(cardImageAlt("En flaska", null)).toBe("En flaska");
  });
});
