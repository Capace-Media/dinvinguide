import { clearGoogleAnalyticsCookies } from "./google-analytics-cookies";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

let hasSentDefaults = false;

// Google only recognises consent commands that are pushed as an `arguments`
// object, which is what Google's own `gtag()` helper does.
function gtag(..._command: unknown[]) {
  window.dataLayer = window.dataLayer ?? [];
  // biome-ignore lint/complexity/noArguments: GTM ignores commands that are pushed as a plain array
  window.dataLayer.push(arguments);
}

// Consent Mode v2 starts from "denied" for everything. This site only asks for
// analytics, so the advertising signals are never granted.
function sendDefaults() {
  if (hasSentDefaults) return;
  hasSentDefaults = true;
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  });
}

// Call before Google Tag Manager is added to the page, so that the defaults
// and the visitor's choice are in the data layer before any tag can run.
export function grantAnalyticsStorage() {
  sendDefaults();
  gtag("consent", "update", { analytics_storage: "granted" });
}

export function revokeAnalyticsStorage() {
  // Nothing was ever granted, so there is nothing to take back.
  if (!hasSentDefaults) return;
  gtag("consent", "update", { analytics_storage: "denied" });
  clearGoogleAnalyticsCookies();
}
