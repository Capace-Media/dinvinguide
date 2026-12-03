import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CookieConsent from "./cookie-consent";

// The cookie banner script puts its banner at the top of the page as soon as it
// runs. If its stylesheet has not been applied yet, the banner takes up space in
// the page flow and pushes everything down, then the page jumps back when the
// stylesheet arrives. The stylesheet therefore has to be part of the page head,
// not added by a script after the page has loaded.
describe("CookieConsent", () => {
  it("includes the banner stylesheet in the server-rendered page", () => {
    const html = renderToStaticMarkup(<CookieConsent />);

    expect(html).toMatch(
      /<link[^>]*rel="stylesheet"[^>]*href="\/silktide\/silktide-consent-manager\.css"/,
    );
  });
});
