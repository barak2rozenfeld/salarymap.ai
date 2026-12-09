# SalaryCompare.ai — Commercial Launch Readiness Checklist

Date: 2026-12-09 · Not legal advice (the AI is not a lawyer and cannot guarantee
freedom from litigation). Tracks GO/NO-GO for public launch + AdSense.

**Owner-defined priority order:** data reliability → commercial-usage rights →
trademarks → privacy → terms of use → security → AdSense. (Rotate the exposed
token immediately, independent of this order.)

Legend: ✅ done · 🟡 in progress / reversible fix on branch · ⬜ todo · 🔴 blocker

## A. Brand & IP
- ✅ Public brand = SalaryCompare.ai; domain purchased; rebrand verified (no `SalaryMap` leaks).
- ✅ No ® used anywhere.
- 🔴 ⬜ Professional trademark clearance search (UNVERIFIED — owner/legal).
- ⬜ Content-license decision + site copyright notice.

## B. Data & licensing
- ✅ Machine-readable source registry + ETL approval gate.
- ✅ World Bank (CC BY 4.0) and BLS (US public domain) verified.
- 🔴 ⬜ Confirm UNDP HDI commercial-reuse terms (UNVERIFIED).
- 🔴 ⬜ Confirm flagcdn ToS OR self-host flags.
- ⬜ Visible data-source attribution + methodology + last-updated on salary pages.

## C. Accuracy & liability
- 🔴 ⬜ Prominent "estimate / informational only / no reliance / as-is, no warranty" disclaimer on every salary page + Terms.
- ✅ Dataset meta states values are estimates; "missing = no data (never 0)" rule in place.
- 🟡 Accuracy improvements ongoing (`feat/salary-reliability`, benchmarked).

## D. Privacy (GDPR/CCPA)
- 🔴 ⬜ **Working contact channel** — `hello@salarycompare.ai` has **no MX record** and cannot receive mail; the GDPR/CCPA rights channel in the Privacy Policy is non-functional until MX/forwarding is provisioned (R19).
- 🟡 ⬜ Disclose flagcdn.com as a third-party recipient (IP+UA) or self-host flags (R7/R20).
- ✅ App collects no personal data; no forms; no DB; no accounts.
- 🟡 GPC signal respected by consent banner.
- 🔴 ⬜ Finalized, lawyer-reviewed Privacy Policy with real controller identity + processors (Vercel, future Google).
- ⬜ Confirm Vercel DPA/plan.
- 🟡 ⬜ Self-host flags to remove third-party IP leak (recommended).

## E. Cookies, consent & ads
- ✅ No ads/analytics/trackers currently loaded (verified + CI-enforced).
- 🔴 ⬜ Google-certified CMP (IAB TCF) + Consent Mode v2 **denied-by-default** for EEA/UK/**Switzerland** before ads. Self-built banner NOT acceptable for personalized ads; **Google's own CMP within AdSense (Privacy & messaging) recommended**.
- ⬜ `ads.txt` with real publisher ID (only once AdSense approved).
- ⬜ Reserve ad slot heights (zero CLS) when ads added.
- ⬜ Tighten CSP (nonces) + extend allow-lists for Google ad domains when ads added.

## F. Legal pages
- ✅ Routes exist: /about /contact /privacy /cookies /terms.
- 🔴 ⬜ Lawyer review; publish finalized versions.
- ⬜ Translate legal pages to all 12 locales (currently English live).
- ⬜ Add Disclaimer + Methodology/Attribution page.

## G. Accessibility (WCAG 2.2 AA)
- ✅ Semantic HTML, RTL, data-table alternatives, lang attr, aria on decorative elements.
- 🔴 ⬜ Verified axe + manual keyboard/screen-reader audit (contrast, focus, reduced-motion, chart color-only).
- ⬜ Do not claim AA conformance until verified.

## H. Security
- 🔴 ⬜ **Rotate exposed GitHub token** (R1).
- ✅ Security headers + CSP served (verified).
- ✅ No secrets in tracked tree; secret-scan in CI.
- ✅ Minimal attack surface (static, no input reflection).

## I. Automation / CI
- ✅ `compliance.yml` (brand, legal pages, trackers, secrets, source approval, SBOM freshness).
- ✅ SBOM generated; no copyleft blocking the app.

## J. Hosting/ops
- ⬜ Set `salarycompare.ai` as Vercel primary domain + `NEXT_PUBLIC_SITE_URL` env.
- ✅ 308 redirects from legacy/preview domains configured.

---

## GO / NO-GO

**Public informational launch (no ads):** **NO-GO** until R3 (disclaimer), R5
(legal pages reviewed/published), R4 (UNDP/flagcdn terms), and R1 (token) are
resolved. Technically deployable; legally gated on disclaimers + licenses + entity.

**AdSense / monetization:** **NO-GO** additionally until R2 (certified CMP +
Consent Mode denied-by-default), `ads.txt`, CSP tightening, and privacy policy
covering Google processing are in place. AdSense review also requires sufficient
original content + published policy pages.

**Recommendation:** resolve owner-action blockers (R1, R6, R8, R9) and approve
disclaimer + legal-page publication; then proceed to the ads-enablement workstream.
