import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearGoogleAnalyticsCookies,
  cookieDomainCandidates,
  listGoogleAnalyticsCookieNames,
} from "./google-analytics-cookies";

describe("listGoogleAnalyticsCookieNames", () => {
  it("finds Google Analytics cookies and ignores the rest", () => {
    const header =
      "_ga=GA1.1.1; _ga_ABC123=GS2.1; _gid=x; _gat_UA1=1; session=abc; garage=1; _gaming=1";

    expect(listGoogleAnalyticsCookieNames(header)).toEqual([
      "_ga",
      "_ga_ABC123",
      "_gid",
      "_gat_UA1",
    ]);
  });

  it("returns nothing for an empty cookie header", () => {
    expect(listGoogleAnalyticsCookieNames("")).toEqual([]);
  });
});

describe("cookieDomainCandidates", () => {
  it("returns the host and every parent that still has a dot", () => {
    expect(cookieDomainCandidates("www.dinvinguide.se")).toEqual([
      "www.dinvinguide.se",
      "dinvinguide.se",
    ]);
  });

  it("returns nothing for a host without a dot", () => {
    expect(cookieDomainCandidates("localhost")).toEqual([]);
  });
});

describe("clearGoogleAnalyticsCookies", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("expires each analytics cookie on the host and on the parent domain", () => {
    const writes: string[] = [];
    vi.stubGlobal("window", { location: { hostname: "www.dinvinguide.se" } });
    vi.stubGlobal("document", {
      get cookie() {
        return "_ga=1; session=abc";
      },
      set cookie(value: string) {
        writes.push(value);
      },
    });

    clearGoogleAnalyticsCookies();

    expect(writes).toHaveLength(3);
    expect(writes.every((write) => write.startsWith("_ga=; expires="))).toBe(
      true,
    );
    expect(
      writes.some((write) => write.endsWith("domain=dinvinguide.se")),
    ).toBe(true);
    expect(writes.some((write) => write.includes("session"))).toBe(false);
  });
});
