import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import handleParse from "./handle-parse";

function render(html: string, parseClasses?: string, noWrapper?: boolean) {
  return renderToStaticMarkup(
    createElement(Fragment, null, handleParse(html, parseClasses, noWrapper)),
  );
}

describe("handleParse", () => {
  it("returns null for empty content", () => {
    expect(handleParse(null)).toBeNull();
    expect(handleParse("")).toBeNull();
  });

  it("wraps the content in a parsed container unless told not to", () => {
    expect(render("<p>Hej</p>")).toBe('<div class="parsed"><p>Hej</p></div>');
    expect(render("<p>Hej</p>", "intro")).toBe(
      '<div class="intro"><p>Hej</p></div>',
    );
    expect(render("<p>Hej</p>", undefined, true)).toBe("<p>Hej</p>");
  });

  it("removes leftover page builder shortcodes", () => {
    expect(render("<p>*section*Hej*row*</p>", undefined, true)).toBe(
      "<p>Hej</p>",
    );
  });

  it("keeps the content of a div that sits inside an inline element", () => {
    expect(
      render('<a href="/x"><div class="box">Text</div></a>', undefined, true),
    ).toBe('<a href="/x"><span class="box">Text</span></a>');
  });

  it("points WordPress images at the cloud host over https", () => {
    const html = render(
      '<img src="http://media.dinvinguide.se/app/uploads/a.jpg" alt="Vin" width="100" height="50">',
      undefined,
      true,
    );
    // The rewritten URL goes to the image optimizer, URL-encoded.
    expect(html).toContain(
      `url=${encodeURIComponent("https://cloud.dinvinguide.se/wp-content/uploads/a.jpg")}`,
    );
    expect(html).toContain('alt="Vin"');
  });

  it("falls back to data-src and drops an image without any source", () => {
    expect(
      render('<img data-src="https://cloud.dinvinguide.se/b.jpg">', "", true),
    ).toContain("https://cloud.dinvinguide.se/b.jpg");
    expect(render("<p>a</p><img>", undefined, true)).toBe("<p>a</p>");
  });

  it("opens external links in a new tab but not internal ones", () => {
    const external = render('<a href="https://example.com">x</a>', "", true);
    expect(external).toContain('target="_blank"');
    expect(external).toContain('rel="noreferrer"');

    const internal = render('<a href="/recept">x</a>', "", true);
    expect(internal).not.toContain("target=");
  });

  it("sends WordPress images through the Next.js image optimizer", () => {
    const html = render(
      '<img src="https://cloud.dinvinguide.se/wp-content/uploads/a.jpg" alt="Vin" width="800" height="600">',
      undefined,
      true,
    );
    expect(html).toContain("/_next/image?url=");
    expect(html).toContain("srcSet=");
  });

  it("serves images from other hosts as they are", () => {
    const html = render(
      '<img src="https://example.com/bild.jpg" alt="Extern" width="800" height="600">',
      undefined,
      true,
    );
    expect(html).toContain('src="https://example.com/bild.jpg"');
    expect(html).not.toContain("/_next/image");
  });

  it("keeps the WordPress alt text and leaves a missing one empty", () => {
    expect(
      render(
        '<img src="https://cloud.dinvinguide.se/wp-content/uploads/a.jpg" alt="Glas med rött vin">',
        undefined,
        true,
      ),
    ).toContain('alt="Glas med rött vin"');
    const withoutAlt = render(
      '<img src="https://cloud.dinvinguide.se/wp-content/uploads/a.jpg">',
      undefined,
      true,
    );
    expect(withoutAlt).toContain('alt=""');
    expect(withoutAlt).not.toContain("Bild från DinVinguide");
  });
});
