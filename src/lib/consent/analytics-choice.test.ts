import { beforeEach, describe, expect, it, vi } from "vitest";

// Both modules keep state, so every test loads a fresh copy of them.
async function loadModules() {
  vi.resetModules();
  const choice = await import("./analytics-choice");
  const store = await import("./analytics-consent");
  return { ...choice, ...store };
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

describe("accepting analytics", () => {
  it("has the consent signals in the data layer before subscribers are told", async () => {
    const { acceptAnalytics, subscribeToAnalyticsConsent } =
      await loadModules();
    let signalsWhenNotified: unknown[][] = [];
    subscribeToAnalyticsConsent(() => {
      signalsWhenNotified = commands();
    });

    acceptAnalytics();

    expect(signalsWhenNotified.map(([, kind]) => kind)).toEqual([
      "default",
      "update",
    ]);
  });

  it("does nothing when the same choice is reported again", async () => {
    // The banner reports the stored choice on every page load.
    const { acceptAnalytics } = await loadModules();

    acceptAnalytics();
    acceptAnalytics();

    expect(commands()).toHaveLength(2);
  });
});

describe("rejecting analytics", () => {
  it("does nothing when analytics was never accepted", async () => {
    const { rejectAnalytics, getAnalyticsConsent } = await loadModules();

    rejectAnalytics();

    expect(commands()).toEqual([]);
    expect(getAnalyticsConsent()).toBe(false);
  });

  it("withdraws consent after it was given", async () => {
    const { acceptAnalytics, rejectAnalytics, getAnalyticsConsent } =
      await loadModules();
    acceptAnalytics();

    rejectAnalytics();

    expect(getAnalyticsConsent()).toBe(false);
    expect(commands().at(-1)).toEqual([
      "consent",
      "update",
      { analytics_storage: "denied" },
    ]);
  });
});
