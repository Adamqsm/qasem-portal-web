/** Public GA4 measurement ID for qasem-portal.com. */
export const GA_ID = "G-QBDGD8NFFW";

/**
 * Analytics runs on the production deployment only. NODE_ENV is "production"
 * on Vercel previews and under `next start`, so it cannot tell them apart;
 * VERCEL_ENV is set by Vercel alone ("production" | "preview" | "development").
 */
export function isProductionDeploy(vercelEnv: string | undefined): boolean {
  return vercelEnv === "production";
}

type GtagWindow = { dataLayer?: unknown[] };

/**
 * Settings that must reach gtag before the library's own `js` and `config`
 * calls: consent mode first (all four signals denied, then only
 * analytics_storage granted, because the visitor accepted), then Google
 * signals and ad personalization off. Without a consent default gtag treats
 * the ad signals as granted. gtag.js reads Arguments objects from the
 * dataLayer, not arrays, hence the `arguments` push.
 */
export function pushGoogleDefaults(win: GtagWindow): void {
  const layer = (win.dataLayer = win.dataLayer || []);
  const gtag = function (..._args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  };
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  });
  gtag("consent", "update", { analytics_storage: "granted" });
  gtag("set", { allow_google_signals: false, allow_ad_personalization_signals: false });
}
