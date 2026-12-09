"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const KEY = "salarymap.consent"; // "granted" | "denied"

/**
 * Lightweight cookie-consent banner. Stores the choice in localStorage and
 * reflects it to Google Consent Mode v2 defaults via `gtag('consent', ...)`.
 * NOTE: before serving personalised ads in the EEA/UK, replace this with a
 * Google-certified CMP (e.g. Funding Choices). This gates our own analytics/ads
 * loaders, which only run in production when IDs are present.
 */
export default function ConsentBanner() {
  const [choice, setChoice] = useState<string | null>("granted"); // deterministic SSR default
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    if (stored === "granted" || stored === "denied") {
      setChoice(stored);
      setReady(true);
      return;
    }
    // Respect the Global Privacy Control opt-out signal: if the browser sends
    // GPC we treat it as a decline automatically (the user can still change it).
    const gpc = (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl;
    if (gpc === true) {
      localStorage.setItem(KEY, "denied");
      setChoice("denied");
    } else {
      setChoice(null);
    }
    setReady(true);
  }, []);

  // Let the permanent "Cookie settings" footer control re-open the banner so a
  // visitor can change or withdraw consent at any time (no need to clear data).
  useEffect(() => {
    const reopen = () => {
      setChoice(null);
      setReady(true);
    };
    window.addEventListener("cookie:open", reopen);
    return () => window.removeEventListener("cookie:open", reopen);
  }, []);

  function decide(value: "granted" | "denied") {
    localStorage.setItem(KEY, value);
    setChoice(value);
    const w = window as unknown as { gtag?: (...a: unknown[]) => void };
    if (typeof w.gtag === "function") {
      w.gtag("consent", "update", {
        ad_storage: value === "granted" ? "granted" : "denied",
        ad_user_data: value === "granted" ? "granted" : "denied",
        ad_personalization: value === "granted" ? "granted" : "denied",
        analytics_storage: value === "granted" ? "granted" : "denied",
      });
    }
  }

  // Only show once the client has confirmed there is no prior choice.
  if (!ready || choice === "granted" || choice === "denied") return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface/95 px-4 py-4 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-text-muted">
          SalaryCompare.ai only uses essential local storage to run. We don&apos;t
          currently use analytics or advertising cookies; if that changes, non-essential
          cookies will load only after you accept here. See our{" "}
          <Link href="/cookies" className="text-accent hover:underline">
            Cookie Policy
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-accent hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => decide("denied")}
            className="rounded-full border border-border px-4 py-1.5 text-xs font-semibold text-text-muted transition-colors hover:text-text"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => decide("granted")}
            className="rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-bg transition-opacity hover:opacity-90"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
