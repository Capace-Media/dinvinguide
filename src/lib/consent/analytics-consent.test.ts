import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getAnalyticsConsent,
  getServerAnalyticsConsent,
  setAnalyticsConsent,
  subscribeToAnalyticsConsent,
} from "./analytics-consent";

afterEach(() => setAnalyticsConsent(false));

describe("analytics consent", () => {
  it("starts without consent, and server rendering never has it", () => {
    expect(getAnalyticsConsent()).toBe(false);
    expect(getServerAnalyticsConsent()).toBe(false);
  });

  it("notifies subscribers when the choice changes", () => {
    const listener = vi.fn();
    subscribeToAnalyticsConsent(listener);

    setAnalyticsConsent(true);
    expect(getAnalyticsConsent()).toBe(true);
    expect(listener).toHaveBeenCalledTimes(1);

    setAnalyticsConsent(false);
    expect(getAnalyticsConsent()).toBe(false);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("does not notify when the choice is repeated", () => {
    // The banner reports the stored choice on every page load.
    const listener = vi.fn();
    setAnalyticsConsent(true);
    subscribeToAnalyticsConsent(listener);

    setAnalyticsConsent(true);

    expect(listener).not.toHaveBeenCalled();
  });

  it("stops notifying after unsubscribing", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToAnalyticsConsent(listener);
    unsubscribe();

    setAnalyticsConsent(true);

    expect(listener).not.toHaveBeenCalled();
  });
});
