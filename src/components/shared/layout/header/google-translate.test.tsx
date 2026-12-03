import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import GoogleTranslate from "./google-translate";

// The point of this component is that the heavy Google Translate script is not
// part of the initial page load. Clicking is not covered here: the unit test
// environment has no DOM.
describe("GoogleTranslate", () => {
  const html = renderToStaticMarkup(<GoogleTranslate />);

  it("renders an accessible button instead of the widget before it is requested", () => {
    expect(html).toContain('aria-label="Översätt sidan"');
    expect(html).toContain('type="button"');
  });

  it("does not add the Google Translate script or its mount point on first render", () => {
    expect(html).not.toContain("translate.google.com");
    expect(html).not.toContain("google_translate_element");
    expect(html).not.toContain("<script");
  });
});
