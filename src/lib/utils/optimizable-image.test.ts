import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import {
  isOptimizableImageSrc,
  OPTIMIZABLE_IMAGE_HOSTS,
} from "./optimizable-image";

const require = createRequire(import.meta.url);
const nextConfig = require("../../../next.config.js") as {
  images: { remotePatterns: { hostname: string; pathname?: string }[] };
};

describe("isOptimizableImageSrc", () => {
  it("accepts WordPress uploads on the media and cloud hosts", () => {
    expect(
      isOptimizableImageSrc(
        "https://cloud.dinvinguide.se/wp-content/uploads/2026/01/a.jpg",
      ),
    ).toBe(true);
    expect(
      isOptimizableImageSrc(
        "https://media.dinvinguide.se/wp-content/uploads/a.jpg",
      ),
    ).toBe(true);
  });

  it("rejects other hosts, other paths, http and invalid URLs", () => {
    expect(isOptimizableImageSrc("https://example.com/wp-content/a.jpg")).toBe(
      false,
    );
    expect(isOptimizableImageSrc("https://cloud.dinvinguide.se/b.jpg")).toBe(
      false,
    );
    expect(
      isOptimizableImageSrc("http://cloud.dinvinguide.se/wp-content/a.jpg"),
    ).toBe(false);
    expect(isOptimizableImageSrc("/app/uploads/a.jpg")).toBe(false);
    expect(isOptimizableImageSrc("")).toBe(false);
  });

  it("matches the WordPress hosts in next.config.js remotePatterns", () => {
    const wordpressHosts = nextConfig.images.remotePatterns
      .filter((pattern) => pattern.pathname === "/wp-content/**")
      .map((pattern) => pattern.hostname);

    expect([...OPTIMIZABLE_IMAGE_HOSTS].sort()).toEqual(wordpressHosts.sort());
  });
});
