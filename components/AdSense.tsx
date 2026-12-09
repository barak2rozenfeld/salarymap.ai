"use client";

import Script from "next/script";

/**
 * Google AdSense loader — PREPARED BUT DISABLED.
 *
 * This renders nothing unless `NEXT_PUBLIC_ADSENSE_ENABLED === "true"` at build
 * time. Ads do NOT serve until the owner sets that env var in the host AND has
 * configured a Google-certified CMP (AdSense → Privacy & messaging) for EEA/UK/CH.
 * See docs/compliance/CMP_INTEGRATION.md.
 *
 * When enabled, Consent Mode v2 defaults to DENIED before any ad/measurement
 * tag; Google's certified CMP updates the signal after the user's choice.
 * The matching CSP allow-list in next.config.mjs is also gated on the same flag.
 */
const CLIENT = "ca-pub-8182952887300779"; // public AdSense publisher ID (not a secret)
const ENABLED = process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true";

export default function AdSense() {
  if (!ENABLED) return null; // prepared, OFF — no ad/tracking code loads

  return (
    <>
      <Script id="consent-mode-default" strategy="beforeInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});`}
      </Script>
      <Script
        id="adsbygoogle-init"
        async
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`}
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />
    </>
  );
}
