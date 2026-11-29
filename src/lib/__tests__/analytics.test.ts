import { describe, expect, it } from "vitest";
import { pushGoogleDefaults } from "@/lib/analytics";

// gtag.js only understands Arguments objects in the dataLayer.
const asCalls = (layer: unknown[]) => layer.map((a) => Array.from(a as ArrayLike<unknown>));

describe("pushGoogleDefaults", () => {
  it("denies every ad signal and grants analytics_storage only", () => {
    const win: { dataLayer?: unknown[] } = {};
    pushGoogleDefaults(win);
    const calls = asCalls(win.dataLayer!);
    expect(calls[0]).toEqual([
      "consent",
      "default",
      { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" },
    ]);
    expect(calls[1]).toEqual(["consent", "update", { analytics_storage: "granted" }]);
    const granted = calls
      .filter((c) => c[0] === "consent")
      .flatMap((c) => Object.entries(c[2] as Record<string, string>))
      .filter(([, v]) => v === "granted")
      .map(([k]) => k);
    expect(granted).toEqual(["analytics_storage"]);
  });

  it("turns Google signals and ad personalization off, after the consent calls", () => {
    const win: { dataLayer?: unknown[] } = {};
    pushGoogleDefaults(win);
    const calls = asCalls(win.dataLayer!);
    expect(calls[2]).toEqual(["set", { allow_google_signals: false, allow_ad_personalization_signals: false }]);
    expect(calls).toHaveLength(3);
  });

  it("pushes Arguments objects and keeps an existing dataLayer", () => {
    const win: { dataLayer?: unknown[] } = { dataLayer: ["existing"] };
    pushGoogleDefaults(win);
    expect(win.dataLayer![0]).toBe("existing");
    expect(Object.prototype.toString.call(win.dataLayer![1])).toBe("[object Arguments]");
  });
});
