# SalaryCompare.ai — Privacy & Data-Flow Inventory (ROPA-lite)

Date: 2026-12-09 · Evidence-based. Not legal advice.

## Summary
The application **does not collect, store, or transmit personal data**. There are
no user accounts, no login, no forms that submit to a server (Contact is a
`mailto:` link), no database, and no server-side runtime state. All personalization
is on-device (localStorage). The privacy surface is limited to the host's server
logs; flag images are self-hosted, so there is **no third-party data flow** at
runtime. Advertising/analytics are **not currently active**.

## Personal data collected by the application
**None.** No name, email, account, payment, or profile is collected by the app.

## On-device storage (first-party, not transmitted)
| Key | Purpose | Contains PII? |
|-----|---------|---------------|
| `salarymap.locale` | selected UI language | No |
| `salarymap.countries` | selected countries for comparison (UI preference) | No |
| `salarymap.you` | user's chosen reference country/occupation (UI preference) | No |
| `salarymap.consent` | cookie-consent choice ("granted"/"denied") | No |
| `salarymap.currency` | chosen display currency (ISO code; default guessed on-device from time zone/browser language, no network) | No |
| `salarymap.period` | chosen pay period (year/month/week) | No |

(Keys keep the legacy lowercase prefix as a stable technical identifier; not public-facing.)

## Third parties / processors
| Party | Role | Personal data involved | Basis / notes |
|-------|------|------------------------|---------------|
| **Vercel** | Hosting / CDN | Server access logs incl. **IP address**, user-agent, timestamps | Processor; rely on Vercel DPA. Owner to confirm plan/DPA. Disclose in Privacy Policy. |
| ~~flagcdn.com~~ | Removed 2026-12-09 | — | Flags are now **self-hosted** (flag-icons, MIT) under `public/flags`, served from our own origin. No visitor IP/UA reaches any third party. (R7/R20 resolved.) |
| Google AdSense | Advertising | cookies/identifiers, IP, ad interactions | **NOT ACTIVE.** Requires certified CMP + consent before enabling. |
| Google Analytics (GA4) | Analytics | cookies/identifiers, IP | **NOT ACTIVE.** Requires consent before enabling. |

Verified: no `gtag`, `googletagmanager`, `adsbygoogle`, `pagead`, `doubleclick`, or
other tracker script is present in source (CI-enforced).

## Data flows
1. User requests a page → Vercel serves static HTML (logs IP).
2. Browser loads self-hosted JS/CSS/fonts (`next/font` Inter, self-hosted) from
   the same origin.
3. Browser loads flag images from the same origin (`/flags/*.svg`, self-hosted) —
   no third-party request.
4. UI preferences + consent stored locally; never sent to a server.

## Data-subject rights
- No stored personal data to access/erase/port at the application level.
- Local preferences are cleared by the user via browser settings.
- For host logs: handled per Vercel's retention/policy (owner to document).

## Legal basis / controller
- **Controller identity: NOT PROVIDED.** Owner must supply a real legal entity or
  named individual + genuine contact before publishing the Privacy Policy. **Do not
  invent an entity, address, registration number, or privacy officer.**
- Lawful basis for future ads/analytics: **consent** (EEA/UK); CCPA/CPRA opt-out
  (US) — to be implemented with the CMP.

## Retention
- Application: none (no server storage).
- Host logs: per Vercel (document actual retention).
- localStorage: until user clears it / consent re-prompt.

## Recommendations (privacy)
1. ✅ Done — flags self-hosted; the only non-essential third-party data flow is removed. *(R7/R20)*
2. Publish a Privacy Policy with real controller identity + Vercel as processor. *(R5/R8/R9)*
3. Before ads/analytics: certified CMP, Consent Mode v2 denied-by-default, CCPA opt-out. *(R2)*
4. Keep GPC handling (implemented) and document it in the policy. *(R12)*
