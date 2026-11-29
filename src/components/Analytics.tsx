"use client";

import { useEffect, useState } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";
import { GA_ID, pushGoogleDefaults } from "@/lib/analytics";
import { type Consent, readConsent, writeConsent } from "@/lib/consent";
import ConsentBanner from "@/components/ConsentBanner";

/**
 * Consent mode and ad features off, before gtag('config'). Rendered ahead of
 * <GoogleAnalytics>: sibling effects run in order, and the library's init
 * script is added in its own effect.
 */
function AdFeaturesOff() {
  useEffect(() => pushGoogleDefaults(window), []);
  return null;
}

/**
 * Google Analytics, behind consent. Nothing loads until the visitor accepts;
 * `enabled` is false everywhere except the production deployment, where the
 * banner is not shown either.
 */
export default function Analytics({ enabled }: { enabled: boolean }) {
  // undefined until mounted: localStorage is unreadable during the static render.
  const [consent, setConsent] = useState<Consent | null | undefined>(undefined);
  useEffect(() => setConsent(readConsent()), []);

  if (!enabled || consent === undefined || consent === "denied") return null;
  if (consent === "granted") {
    return (
      <>
        <AdFeaturesOff />
        <GoogleAnalytics gaId={GA_ID} />
      </>
    );
  }
  return (
    <ConsentBanner
      onChoose={(choice) => {
        writeConsent(choice);
        setConsent(choice);
      }}
    />
  );
}
