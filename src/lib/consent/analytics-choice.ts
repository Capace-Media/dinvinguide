import { getAnalyticsConsent, setAnalyticsConsent } from "./analytics-consent";
import {
  grantAnalyticsStorage,
  revokeAnalyticsStorage,
} from "./google-consent";

// Called by the cookie banner when the visitor accepts or rejects analytics,
// and again for the stored choice on every page load. Both are no-ops when
// nothing changes.
//
// The signals for Google are sent first and the store is updated second. The
// store update is what makes Google Tag Manager render, so by then the consent
// commands are already in the data layer.

export function acceptAnalytics() {
  if (getAnalyticsConsent()) return;
  grantAnalyticsStorage();
  setAnalyticsConsent(true);
}

export function rejectAnalytics() {
  if (!getAnalyticsConsent()) return;
  revokeAnalyticsStorage();
  setAnalyticsConsent(false);
}
