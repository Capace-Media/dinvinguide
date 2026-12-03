import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ConsentGatedGoogleTagManager from "./consent-gated-google-tag-manager";

// The point of this component is that the browser makes no request to Google
// before the visitor has accepted analytics cookies. The page HTML is rendered
// without a visitor, so it must never contain Google Tag Manager.
describe("ConsentGatedGoogleTagManager", () => {
  it("renders nothing before consent has been given", () => {
    const html = renderToStaticMarkup(<ConsentGatedGoogleTagManager />);

    expect(html).toBe("");
    expect(html).not.toContain("googletagmanager");
  });
});
