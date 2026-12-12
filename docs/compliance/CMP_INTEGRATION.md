# CMP Integration Plan

> **STATUS: ACTIVATED 2026-12-12.** AdSense is enabled
> (`NEXT_PUBLIC_ADSENSE_ENABLED=true` in Vercel), and Google's certified CMP is
> live (Privacy & messaging → GDPR + CCPA messages, both "1 active"). The old
> self-built placeholder `components/ConsentBanner.tsx` has been **removed**;
> Google's CMP is now the single consent UI, and the footer "Cookie settings"
> control reopens it via `googlefc.showRevocationMessage()`
> (`components/CookieSettingsButton.tsx`). Privacy & Cookie pages updated to
> describe advertising as active. The plan below is retained for reference.

Date: 2026-12-09. For when the owner decides to enable AdSense.

## Why a certified CMP is required
For personalized advertising to users in the **EEA, UK and Switzerland**, Google
requires a **Google-certified Consent Management Platform** implementing **IAB TCF**,
plus **Consent Mode v2 defaulting to denied** before the user chooses. A self-built
banner (the current placeholder) is **not** acceptable for ads.

**Recommended:** Google's own CMP, built into AdSense under
**Privacy & messaging** (formerly Funding Choices) — free, certified, least effort.

## Current state in this repo (ready to extend)
- `components/ConsentBanner.tsx` — placeholder banner; stores choice in
  `localStorage` and calls `gtag('consent','update',…)` *if* a `gtag` exists.
  Respects GPC. Re-openable via the footer "Cookie settings" link (`cookie:open`).
- No analytics/ad/tracking script is loaded anywhere (CI-enforced by
  `scripts/compliance_check.py`).

## Activation steps (owner + agent, on approval)
1. **AdSense account** approved for `salarycompare.ai`; copy the publisher ID
   (`ca-pub-…`).
2. **Enable Google CMP** in AdSense → Privacy & messaging → create a GDPR + CCPA
   message for the required regions.
3. **Consent Mode v2 default (denied)** — add, before any ad/analytics tag, in
   `app/layout.tsx` `<head>` (production + consent-present only):
   `gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:[...]})`.
   Replace the placeholder banner with the CMP; keep `cookie:open` to reopen it.
4. **`ads.txt`** at the site root (`public/ads.txt`) with the real line
   `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`.
5. **CSP** (in `next.config.mjs`) — extend allow-lists:
   - `script-src`: add `https://pagead2.googlesyndication.com https://www.googletagmanager.com`; migrate inline scripts to **nonces** (drop `'unsafe-inline'` for scripts).
   - `frame-src`: add `https://googleads.g.doubleclick.net https://tpc.googlesyndication.com`.
   - `img-src`: add `https://*.g.doubleclick.net https://*.googlesyndication.com`.
   - `connect-src`: add Google ad/measurement endpoints as needed.
6. **Reserve ad slot heights** (fixed min-height containers) so ads cause **zero
   CLS**. A placeholder "ADVERTISEMENT" slot already reserves space on the home page.
7. **Legal pages**: flip the "not currently active" wording in Privacy/Cookies/Terms
   to active once ads are live; add the CMP/TCF vendor disclosure.
8. **Re-run** `scripts/compliance_check.py` (will then expect the gated trackers)
   and verify consent gating + CLS + CSP in staging before production.

## Scaffolding already in place (PREPARED, OFF — 2026-12-09)
A gated integration is committed but inert until the owner enables it:
- `components/AdSense.tsx` — loads Consent Mode v2 (default **denied**) + the
  AdSense script, but renders **nothing** unless `NEXT_PUBLIC_ADSENSE_ENABLED=true`.
  Mounted in `app/layout.tsx`. Publisher ID `ca-pub-8182952887300779` (public).
- `public/ads.txt` — authorizes Google as seller (declaration only; serves no ads).
- `next.config.mjs` — CSP adds Google ad domains **only** when the same flag is
  `true`; with it unset the live CSP is unchanged.
- `scripts/compliance_check.py` exempts `AdSense.tsx` (sanctioned gated loader).

**To activate:** configure Google's CMP in AdSense, set
`NEXT_PUBLIC_ADSENSE_ENABLED=true` in Vercel, redeploy; then reserve ad slot
heights (zero CLS) and flip the legal-page wording to "active".

## Gate
Do not set the flag / perform steps 2–7 until the owner approves enabling
monetization and the launch-checklist blockers (disclaimer, legal review, license
confirmations, token rotation, MX/contact) are cleared. See
`docs/compliance/COMMERCIAL_LAUNCH_CHECKLIST.md`.
