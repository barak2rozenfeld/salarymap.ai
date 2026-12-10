# Release Compliance Report — SalaryCompare.ai

Produced by the independent `legal-compliance` reviewer (read-only) · verification
date **2026-12-09** · production domain https://salarycompare.ai. Not legal advice;
the reviewer is not a lawyer and cannot guarantee freedom from litigation.

## Release recommendation: **FAIL**
A CRITICAL unresolved issue (a live GitHub PAT embedded in the git remote) mandates
FAIL. Independently, unverified material legal/licensing items (UNDP license,
flagcdn ToS/IP leak, trademark) and a non-functional rights-contact email mean the
release could not be PASS even after the token is rotated. Re-review required after
corrective actions 1–6 below.

## Review scope
Initial pre-launch review of current repository state + live site. Each key claim
was independently spot-checked in code (not taken on trust from session docs); data
and dependency licensing confirmed from `data/source_registry.json` / `data/sbom.json`;
live checks (headers, robots, sitemap, canonical, hreflang, MX) re-run today.

## Verified PASS (evidence)
- **No analytics/ad/tracker scripts load.** `gtag` is called only if already defined
  (`components/ConsentBanner.tsx:10,52–54`); no ad/analytics loader exists.
- **Security headers + CSP** present and served live, matching `next.config.mjs:39–66`
  (CSP, HSTS, X-Content-Type-Options, X-Frame-Options: DENY, Referrer-Policy,
  Permissions-Policy incl. `browsing-topics=()`, COOP).
- **Consent UX**: GPC auto-decline (`ConsentBanner.tsx:28–31`), `cookie:open` reopen
  (`:40–47`), `CookieSettingsButton` in both footers (`SiteFooter.tsx`, `ContentShell.tsx`).
- **Legal pages do not claim ads/analytics are active** (`app/privacy|cookies|terms|about`).
- **Salary engine**: nominal = `usMedian × incomeFactor × (costOfLiving/60)`, PPP computed
  once — no double-count (`lib/data.ts:185–190`); average is an unweighted mean rounded
  to $100 (`:372,192–194`).
- **Dependency licenses**: no GPL/AGPL/SSPL in `data/sbom.json`; LGPL (sharp/libvips,
  runtime, dynamically linked), MPL (lightningcss, dev-only), CC-BY-4.0 (caniuse-lite).
- **Live SEO**: robots.txt 200 + Sitemap directive; sitemap.xml 200 with 22,447 URLs;
  canonical `https://salarycompare.ai`; hreflang = 0 (client-side i18n, expected).

## New compliance risks
- **CRITICAL — Exposed GitHub PAT** in `.git/config:12` (embedded in the remote URL).
  Live, long-lived repo credential; also discloses the operator's GitHub handle.
  Token value present — **must rotate** (not printed here).
- **HIGH — Sole contact channel non-functional.** Legal pages route GDPR/CCPA rights
  and contact to `mailto:hello@salarycompare.ai` (`app/privacy/page.tsx:143–148,171–177`),
  but **no MX record exists** for salarycompare.ai (only SOA; Vercel DNS) → rights
  requests cannot be received, undermining the promised rights mechanism.

- **Currency selector (2026-12-09): PASS WITH CONDITIONS** (legal-compliance
  review, no critical findings). Conditions addressed in the same change:
  "annual USD" copy reworded (12 locales), FX disclosure on content pages,
  Cookie/Privacy Policy storage inventory updated (R22 resolved). Rate-staleness
  for high-devaluation currencies accepted with disclosure (R21, open).

## Previously identified, still-open
- **UNDP HDI license (CC BY 3.0 IGO) — NOT VERIFIED / HIGH**, yet `usedInProduction:true`
  (`source_registry.json:29–44`).
- ~~**flagcdn — HIGH (privacy)**~~ **RESOLVED 2026-12-09**: flags are now self-hosted
  (flag-icons, MIT) under `public/flags`, served from `'self'`; flagcdn removed from
  the CSP. No third-party flag request / IP+UA leak remains (R7/R20 closed).
- **Trademark "SalaryCompare.ai" — NOT VERIFIED** (descriptive mark; no clearance).
- **Operator / legal-entity identity — HIGH**: not provided on any page (needed for
  GDPR controller identity + EU/consumer transparency). Must not be invented.
- **Identical cross-occupation rankings — MEDIUM**: hybrid engine not deployed; the
  ranking is fully determined by `incomeFactor × costOfLiving` (occupation-independent,
  `lib/data.ts:196–200,313–325`). Disclosed on About, but an accuracy limitation.
- **CSP `'unsafe-inline'` (script & style) — MEDIUM** (`next.config.mjs:48–49`).
- **WCAG 2.2 AA + Lighthouse — NOT VERIFIED** (not formally tested).

## Required corrective actions + acceptance criteria
1. **Rotate the PAT now**; switch remote to SSH/credential helper. *Accept:* token
   revoked on GitHub; no secret in `.git/config`; confirmed not pushed to a public remote.
2. **Working contact channel**: provision MX (or a form/alternate). *Accept:*
   `nslookup -type=mx salarycompare.ai` returns a record; test email received.
3. **Publish operator identity** (legal entity/trading name, jurisdiction, controller
   contact) on Privacy/Terms/About. *Accept:* present & consistent.
4. **Confirm UNDP commercial-reuse terms** or remove HDI from production. *Accept:*
   registry UNDP `licenseVerifiedByAgent:true` with cited source, or `usedInProduction:false`.
5. ✅ **flagcdn resolved**: flags self-hosted (flag-icons, MIT), served from `'self'`.
6. **Trademark clearance** (qualified counsel). *Accept:* documented search/opinion.
7. **CSP hardening** when ads/analytics land: replace `'unsafe-inline'` with nonces.
8. **LGPL notice** recorded in THIRD_PARTY_NOTICES (sharp/libvips). 
9. **Accessibility**: run WCAG 2.2 AA + Lighthouse; fix critical failures.

## Matters requiring qualified legal review
Trademark clearance (descriptive mark); UNDP/HDRO + flagcdn terms and the flagcdn
IP-disclosure analysis under GDPR/ePrivacy; GDPR/CCPA controller identity, lawful
basis for Vercel server logs; adequacy of the "modelled estimates" disclaimer given
identical cross-occupation rankings.

## Branch review — ILOSTAT occupation-structure model (`feat/ilo-anchored-model`, 2026-12-10)
Verdict **PASS WITH CONDITIONS**; findings 1–5 re-verified resolved; owner approved
merge 2026-12-10. Registry → `usedInProduction:true`; "Methodology updated" date shown in Sources.
- ILO rights page re-fetched by the reviewer: datasets CC BY 4.0 from 3 May 2023.
- HIGH: user-visible "modified" notice required → added to `sources.items.ilostat.use`
  (12 locales) + "Not prepared, reviewed or endorsed by the ILO" in `sources.method`.
- MEDIUM: licence links → CC BY / CC BY IGO labels now link to the licence deeds (`Sources.tsx`).
- LOW: footer credit now lists ILOSTAT (12 locales; stale Hebrew placeholder replaced).
- LOW: `_meta.purpose` reworded to "derived". Methodology change: salaries now vary
  by occupation group within a country (addresses "identical cross-occupation rankings").
- Open (qualified review, optional): confirm the ILOSTAT data points fall under the
  post-3-May-2023 publication licence.
- Targeted re-verification of `Sources.tsx` + message files required before merge.

## Verified-by reviewer
Independent `legal-compliance` subagent review, read-only; file:line evidence above.
