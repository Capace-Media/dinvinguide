import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CookieConsent from "./cookie-consent";

// The cookie banner script puts its banner at the top of the page as soon as it
// runs. If its stylesheet has not been applied yet, the banner takes up space in
// the page flow and pushes everything down, then the page jumps back when the
// stylesheet arrives (a large layout shift). The stylesheet therefore has to be
// part of the app stylesheet that every page loads before it paints.
const stylesDir = new URL("../../app/styles/", import.meta.url);

describe("CookieConsent", () => {
  it("is part of the app stylesheet, not loaded separately", () => {
    const globals = readFileSync(new URL("globals.css", stylesDir), "utf8");

    expect(globals).toMatch(/@import\s+"\.\/silktide-consent-manager\.css"/);
    expect(existsSync(new URL("silktide-consent-manager.css", stylesDir))).toBe(
      true,
    );
  });

  it("does not add a stylesheet of its own", () => {
    const html = renderToStaticMarkup(<CookieConsent />);

    expect(html).not.toMatch(/<link[^>]*rel="stylesheet"/);
  });
});
