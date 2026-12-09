# SalaryCompare.ai — Legal, Compliance, IP & Commercial Readiness Audit

**Status:** Phase A audit (evidence-based). Not legal advice.
**Branch:** `chore/compliance-audit` · **Date:** 2026-12-09 · **Reviewer:** AI agent
**Scope:** repository at commit on `main` (post-rebrand) + reversible Phase B mitigations on this branch.

> **Important honesty notes.** This document records only what was verified in
> the repository and from first-party source documentation. Items that require
> external verification (trademark databases, exact license terms of some data
> sources, company/legal-entity facts) are explicitly marked **UNVERIFIED** and
> must not be treated as conclusions. No company, address, registration number,
> privacy officer, or certification has been invented. No trademark search was
> performed against any registry.
>
> **Not a lawyer / no guarantee.** The AI (Cursor) is not a lawyer and this is not
> legal advice. It can perform technical checks, review licenses, prepare drafts,
> and identify risks — it **cannot guarantee freedom from litigation or
> regulatory action**. Obtain qualified legal counsel in the relevant
> jurisdictions before public launch and before enabling advertising.

### 0.1 Owner-defined priority order (before enabling ads)
Per the owner, address items in this sequence:
**1) Data reliability → 2) Commercial-usage rights (data licenses) →
3) Trademarks → 4) Privacy → 5) Terms of use → 6) Security → 7) AdSense.**
This register and the launch checklist are organized to support that order; the
exposed-token rotation (B1/R1) is the one item to do immediately regardless of
sequence because it is an active credential compromise.

---

## 0. Executive summary

SalaryCompare.ai is a fully static, no-login, no-database informational site
(Next.js 16 / SSG) that visualizes **estimated** salaries across 131 countries
and 169 professions, built from public datasets (World Bank, UNDP HDI, US BLS).
Revenue model is Google AdSense only; **no ads, analytics, or trackers are
currently loaded** (verified — see §5/§6). There is no user account system,
no payment processing, and no collection of personal data by the application
itself.

**Overall readiness: NOT YET LAUNCH-READY for monetization.** The product is in
good technical and licensing shape, but a small number of **blocking** items must
be resolved by the owner before enabling ads or representing the figures as
authoritative. The highest-priority blockers:

| # | Blocker | Owner action |
|---|---------|--------------|
| B1 | **Exposed GitHub token** still present in the local `origin` remote URL (and previously in chat). | Revoke/rotate immediately; switch to SSH or credential manager. |
| B2 | **AdSense cannot be enabled** without a Google-certified CMP (IAB TCF) and denied-by-default Consent Mode v2 in the EEA/UK. Current banner is a placeholder. | Integrate certified CMP before ads. |
| B3 | **Salary figures are estimates, not measured wages.** Needs prominent, consistent disclaimer + "no reliance" / "as-is" liability language on every salary page and in Terms. | Approve disclaimer copy; publish legal pages. |
| B4 | **Data-source license confirmation**: UNDP HDI reuse terms and flagcdn ToS are **UNVERIFIED**. | Confirm commercial-reuse terms, or self-host/replace. |
| B5 | **Legal pages are drafts** and not reviewed by a lawyer; trademark status is **UNVERIFIED**. | Legal review; professional trademark search. |

Reversible, low-risk technical mitigations implemented on this branch (Phase B):
security headers + CSP, GPC (Global Privacy Control) handling in the consent
banner, a machine-readable data-source registry with an ETL approval gate, an
automated compliance CI gate, and an SBOM generator. None change the brand,
publish legal docs, enable ads, or alter salary data.

---

## 1. Trademark & brand (§ brief 1)

- Public brand: **SalaryCompare.ai**; domain `salarycompare.ai` purchased by owner.
- **UNVERIFIED:** No trademark-registry search (USPTO/EUIPO/WIPO/national) was
  performed. Availability and conflict risk are **unknown**. See
  `docs/compliance/TRADEMARK_REVIEW.md` for methodology and recommended next steps.
- The registered-trademark symbol (®) is **not** used anywhere (verified); it must
  not be used unless/until registration is confirmed. "™" may be used to assert
  common-law rights but is currently not used.
- Rebrand completeness: automated gate (`scripts/compliance_check.py`) confirms
  **no user-visible "SalaryMap" brand token** remains in `app/`, `components/`,
  `messages/`. Lowercase technical identifiers (`salarymap.consent` localStorage
  key, npm package name `salarymap`, `salarymap-bot` CI committer) were
  intentionally preserved and are not public-facing.

## 2. Copyright & original content (§2)

- Site code, copy, SVG icons, and `public/favicon.svg` are original to the project
  (verified: favicon is a hand-authored chart motif; icons are inline SVG).
- Salary figures are **derived/computed estimates** from public data, not copied
  tables — reduces database-right exposure. Methodology is disclosed in dataset
  `meta.methodology` and should be surfaced in the UI/legal pages.
- Recommend adding a clear site copyright notice and a content license decision
  (owner to choose: all-rights-reserved vs. open) — currently unspecified.

## 3. Data-source licensing (§3)

Production dataset (`data/dataset.json`) uses exactly three sources; see the
machine-readable registry `data/source_registry.json` and `docs/compliance/DATA_LICENSES.md`.

| Source | Use | License (as documented) | Verified by agent | Status |
|--------|-----|-------------------------|-------------------|--------|
| World Bank WDI | income factor, price level | CC BY 4.0 | yes | approved w/ attribution |
| UNDP HDI | quality-of-life | stated CC BY 3.0 IGO | **no** | approved w/ conditions — **confirm terms** |
| US BLS OEWS | US median wages | US-gov public domain (17 USC §105) | yes | approved (no endorsement claim) |
| flagcdn.com | flag images (runtime) | flags public-domain; CDN free | **no** | approved w/ conditions — **privacy + ToS** |
| Eurostat SES | **benchmark only** (reliability branch) | free reuse w/ attribution | yes | not in production |

**Prohibited (not used, must never be scraped):** Glassdoor, Levels.fyi, PayScale,
Numbeo, LinkedIn. Recorded in the registry's `prohibited` list.

**Attribution:** dataset `meta.sources` carries source+license+URL. A visible
"Data sources & licenses" attribution must appear on salary pages / an About or
Methodology section before launch.

## 4. Open-source license compliance (§4)

SBOM: `data/sbom.json` (131 components incl. transitive; generated by
`scripts/gen_sbom.mjs`). Distribution:

- Permissive majority: MIT (73), Apache-2.0 (17), ISC (10), 0BSD (2), BSD-3 (1),
  BlueOak-1.0.0 (1), CC-BY-4.0 (1, `caniuse-lite`, dev data).
- **Reciprocal/copyleft to note (no app-source obligation):**
  - **LGPL-3.0-or-later** — `@img/sharp-libvips-*` (native image lib used by
    Next.js image/OG). Used as an unmodified, dynamically-linked library; LGPL
    obligations (don't modify libvips, allow relinking, provide notice) are met
    by normal usage. **No requirement to open-source our code.**
  - **MPL-2.0** — `lightningcss*` (**dev/build only**, via Tailwind v4). File-level
    copyleft; no obligation on our proprietary source.
- **No GPL, AGPL, or SSPL** anywhere — nothing forces us to release source.
- Action: ship `docs/compliance/THIRD_PARTY_NOTICES.md`; keep SBOM current via CI gate.

## 5. Privacy & data protection (GDPR/CCPA) (§5)

Full data-flow inventory: `docs/compliance/PRIVACY_INVENTORY.md`.

- **Application collects no personal data**: no accounts, no forms (Contact is a
  `mailto:` link), no server-side storage, no database.
- **On-device only:** localStorage keys (`salarymap.countries`, `salarymap.you`,
  `salarymap.locale`, `salarymap.consent`) store UI preferences + consent choice;
  not transmitted, not PII.
- **Processors / third parties:**
  - **Vercel** (host) processes server access logs incl. IP — rely on Vercel's
    DPA; disclose in Privacy Policy. (Owner to confirm Vercel plan/DPA.)
  - **flagcdn.com** receives visitor IP + user-agent on every flag image request
    **with no consent gate** — an ePrivacy/GDPR third-party-content consideration.
    Mitigation options: self-host flags (removes the third party) or disclose +
    justify. **Recommended: self-host before launch.**
- **Future (ads/analytics):** AdSense + GA4 will set cookies / process personal
  data and require lawful basis + consent (EEA/UK) and CCPA/CPRA opt-out (US).
  Not yet active.
- GPC: now respected by the consent banner (Phase B) — a GPC signal auto-declines.

## 6. Cookies, consent & AdSense policy (§6)

- **Current state (verified):** no `googletagmanager`, `gtag` loader, `adsbygoogle`,
  `pagead`, `doubleclick`, or any analytics/ad script is present in source. Nothing
  is set before consent because nothing loads. CI gate enforces this.
- The existing `ConsentBanner` is a **placeholder** that writes a choice to
  localStorage and would call `gtag('consent','update',…)` if a gtag were present.
  It is **not** a Google-certified CMP and does **not** implement IAB TCF. **A
  self-built cookie mechanism is NOT acceptable for serving personalized ads** and
  must not be relied on for that purpose.
- **Blocker for ads (B2):** For personalized advertising to users in the **EEA, the
  UK, and Switzerland**, Google requires a **Google-certified Consent Management
  Platform (CMP)** that integrates IAB TCF, plus Consent Mode v2 **defaulting to
  denied** before the user chooses. **Google's own CMP (available within AdSense /
  Privacy & messaging, formerly Funding Choices) is the recommended option** and
  satisfies this requirement. Must be in place before enabling ads. When added:
  reserve ad slot heights (zero CLS), add `ads.txt` with the real publisher ID, and
  extend CSP allow-lists for Google ad domains.

## 7. Salary-data accuracy & liability (§7)

- Figures are **model estimates** (`salary = BLS US median × country income
  factor`, cost-of-living and PPP adjusted). The dataset `meta` already states
  "Per-country-per-occupation values are ESTIMATES, not directly measured."
- **Risk:** users or employers relying on figures for negotiation/decisions →
  misrepresentation/consumer-protection exposure if presented as authoritative.
- **Required before launch (B3):** prominent, consistent "estimate / informational
  only / no reliance / as-is, no warranty" disclaimer on every salary page and in
  Terms; surface methodology + last-updated + sources; "missing = no data" (never
  show 0) — already a data rule.
- A parallel reliability-improvement effort (`feat/salary-reliability` branch) is
  improving accuracy against an independent Eurostat benchmark; does not remove the
  need for the disclaimer.

## 8. Legal pages & disclosures (§8)

Present routes (verified): `/about`, `/contact`, `/privacy`, `/cookies`, `/terms`.
They are **drafts**, English-only in their current published form, and **not
lawyer-reviewed**. Gaps: no explicit "estimates/no-reliance" disclaimer page, no
visible data-source attribution/methodology page, no copyright notice, no clear
data-controller identity (owner has not provided a legal entity — must not be
invented). English/Hebrew/RTL + 12 locales exist for the app but legal-page
translation is pending. See `docs/legal-drafts/` (Phase C) and
`docs/compliance/COMMERCIAL_LAUNCH_CHECKLIST.md`.

## 9. Accessibility (WCAG 2.2 AA) (§9)

- Strengths: semantic HTML, real `<button>`/`<a>` elements, `lang` attribute, RTL
  support (he/ar) via logical properties, data tables as text alternatives to
  charts, `aria-hidden` on decorative flags/aurora, `dialog` role + `aria-label`
  on the consent banner.
- To verify/fix before claiming AA (not yet audited with tooling): color-contrast
  on the dark theme for muted text, visible focus indicators, chart color meaning
  not conveyed by color alone, consent banner reachability/focus order, prefers-
  reduced-motion for framer-motion/aurora animations.
- Action: run automated (axe) + manual keyboard/screen-reader pass in QA (Phase D).
  **Do not claim conformance until verified.**

## 10. Security (OWASP) (§10)

- **B1 (critical):** GitHub PAT remains in the local `origin` URL (`git remote -v`)
  and was exposed in chat → treat as compromised. **Revoke/rotate now.** It is in
  the untracked local `.git/config`, not committed to the tree (verified: no secret
  pattern in tracked files), so no history rewrite is required, but the credential
  itself must be invalidated. Recommend SSH remote or `gh auth`/credential manager.
- Attack surface is minimal: static site, no user input reflected into HTML, no
  DB, no auth, no server runtime state.
- Phase B added: CSP + HSTS + `X-Content-Type-Options` + `X-Frame-Options: DENY`
  + `Referrer-Policy` + `Permissions-Policy` + COOP (verified served, status 200).
  CSP currently allows `'unsafe-inline'` for script/style (required by Next inline
  bootstrap + framer inline styles); acceptable given no injection surface, to be
  tightened to nonces when ads land.
- GitHub Actions `update-data.yml` uses `permissions: contents: write` (needed to
  commit refreshed data). Compliance workflow uses `contents: read` (least priv).

## 11. International commercial readiness (§11)

- 12 locales (en, he, ar, de, es, fr, pt, it, ru, zh, ja, nl); RTL supported.
- Multi-jurisdiction exposure (EEA/UK GDPR+ePrivacy, US CCPA/CPRA, others) because
  content is global. Consent + privacy disclosures must cover these before ads.
- Currency shown in USD with PPP/cost-of-living context; clearly labeled estimates.
- No export-control, no restricted goods, no payments — low commercial-regulatory
  surface aside from privacy/advertising.

## 12. Automated compliance validation (§12)

Implemented on this branch:
- `scripts/compliance_check.py` — brand leaks, required legal pages, ungated
  trackers, committed-secret patterns. **PASS.**
- `scripts/validate_sources.py` — every production data source must be registered
  and approved with attribution. **PASS** (2 verification warnings surfaced).
- `scripts/gen_sbom.mjs` — SBOM + copyleft flagging.
- `.github/workflows/compliance.yml` — runs all three on PR/push.

## 13. Documentation & risk register (§13)

Deliverables produced: this audit, `docs/compliance/LEGAL_RISK_REGISTER.md`,
`docs/compliance/COMMERCIAL_LAUNCH_CHECKLIST.md`, `docs/compliance/TRADEMARK_REVIEW.md`,
`docs/compliance/PRIVACY_INVENTORY.md`, `docs/compliance/THIRD_PARTY_NOTICES.md`,
`docs/compliance/DATA_LICENSES.md`, `docs/compliance/ASSET_LICENSES.md`, `data/source_registry.json`,
`data/sbom.json`.

## 14. Stop-gates respected (§14)

No action was taken on any item requiring owner approval: brand/domain unchanged,
no paid services, **legal pages not published/translated live**, ads not enabled,
no functionality removed, no ambiguous licenses accepted, nothing merged/deployed.
All Phase B changes are reversible and confined to this branch.

## 15. Recommended sequence to launch

1. **Owner:** rotate GitHub token (B1); confirm Vercel DPA; decide legal entity /
   data-controller identity (or decide to operate as named individual).
2. **Owner + legal:** professional trademark search; confirm UNDP + flagcdn terms;
   review/approve legal page drafts + disclaimer copy.
3. **Agent (on approval):** self-host flags (remove third-party IP leak); finalize
   + translate + publish legal pages; add methodology/attribution page.
4. **Agent (on approval):** integrate certified CMP + Consent Mode v2 denied-by-
   default; add `ads.txt`; tighten CSP; then enable AdSense.
5. **QA (Phase D):** WCAG AA audit, security re-check, compliance CI green.
6. **GO/NO-GO** per `docs/compliance/COMMERCIAL_LAUNCH_CHECKLIST.md`.
