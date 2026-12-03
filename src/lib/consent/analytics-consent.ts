// The visitor's choice for analytics cookies. The cookie banner writes it and
// the components that load analytics read it. Nothing is stored here: the banner
// keeps the choice in localStorage and reports it again on every page load.

// This module is also evaluated on the server during SSR, where module scope is
// shared by every request. That is safe here: the choice is only written from
// the cookie banner's callbacks in the browser, and server rendering reads
// `getServerAnalyticsConsent` instead of this variable.

type Listener = () => void;

const listeners = new Set<Listener>();
let isAnalyticsConsentGiven = false;

export function subscribeToAnalyticsConsent(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getAnalyticsConsent() {
  return isAnalyticsConsentGiven;
}

// Without a visitor there is no consent, so server rendering never loads analytics.
export function getServerAnalyticsConsent() {
  return false;
}

export function setAnalyticsConsent(isGiven: boolean) {
  if (isGiven === isAnalyticsConsentGiven) return;
  isAnalyticsConsentGiven = isGiven;
  for (const listener of listeners) listener();
}
