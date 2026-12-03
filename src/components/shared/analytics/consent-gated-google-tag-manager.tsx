"use client";

import { useSyncExternalStore } from "react";
import { GoogleTagManager } from "@next/third-parties/google";
import {
  getAnalyticsConsent,
  getServerAnalyticsConsent,
  subscribeToAnalyticsConsent,
} from "@/lib/consent/analytics-consent";

const gtmId = process.env.NEXT_PUBLIC_GOOGLE_TAG_MANAGER_ID;

// Google Tag Manager, and everything it loads, is only added to the page after
// the visitor has accepted analytics cookies. Before that the browser makes no
// request to Google. The consent signals for Google are sent by
// `acceptAnalytics` before the consent changes, so they are already in the data
// layer when this renders.
export default function ConsentGatedGoogleTagManager() {
  const hasConsent = useSyncExternalStore(
    subscribeToAnalyticsConsent,
    getAnalyticsConsent,
    getServerAnalyticsConsent,
  );

  if (!gtmId || !hasConsent) return null;

  return <GoogleTagManager gtmId={gtmId} />;
}
