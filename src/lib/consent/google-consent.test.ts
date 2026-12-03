import { beforeEach, describe, expect, it, vi } from "vitest";

// The module remembers that the defaults were sent, so every test loads a
// fresh copy.
async function loadConsentModule() {
  vi.resetModules();
  return import("./google-consent");
}

function commands() {
  return (window.dataLayer ?? []).map((entry) =>
    Array.from(entry as ArrayLike<unknown>),
  );
}

beforeEach(() => {
  vi.stubGlobal("window", {
    dataLayer: [],
    location: { hostname: "dinvinguide.se" },
  });
  vi.stubGlobal("document", { cookie: "_ga=1" });
});

describe("Google consent signals", () => {
  it("sends everything as denied first and then grants analytics only", async () => {
    const { grantAnalyticsStorage } = await loadConsentModule();

    grantAnalyticsStorage();

    expect(commands()).toEqual([
      [
        "consent",
        "default",
        {
          ad_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied",
          analytics_storage: "denied",
        },
      ],
      ["consent", "update", { analytics_storage: "granted" }],
    ]);
  });

  it("pushes commands as arguments objects, which is what Google reads", async () => {
    const { grantAnalyticsStorage } = await loadConsentModule();

    grantAnalyticsStorage();

    for (const entry of window.dataLayer ?? []) {
      expect(Object.prototype.toString.call(entry)).toBe("[object Arguments]");
    }
  });

  it("sends the defaults only once", async () => {
    const { grantAnalyticsStorage } = await loadConsentModule();

    grantAnalyticsStorage();
    grantAnalyticsStorage();

    expect(commands().filter(([, kind]) => kind === "default")).toHaveLength(1);
  });

  it("denies analytics again when consent is withdrawn", async () => {
    const { grantAnalyticsStorage, revokeAnalyticsStorage } =
      await loadConsentModule();
    grantAnalyticsStorage();

    revokeAnalyticsStorage();

    expect(commands().at(-1)).toEqual([
      "consent",
      "update",
      { analytics_storage: "denied" },
    ]);
  });

  it("does nothing when consent was never given", async () => {
    const { revokeAnalyticsStorage } = await loadConsentModule();

    revokeAnalyticsStorage();

    expect(commands()).toEqual([]);
  });
});
