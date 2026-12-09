# SalaryCompare.ai — Legal/Compliance Risk Register

Date: 2026-12-09 · Branch: `chore/compliance-audit` · Evidence-based. Not legal advice.

**Severity** = impact if it materializes. **Likelihood** at current state.
**Status:** open / mitigated (reversible fix on this branch) / owner-action.
Blocking items (must resolve before monetization/launch) are marked **BLOCKER**.

| ID | Area | Risk | Sev | Like. | Status | Mitigation / owner action |
|----|------|------|-----|-------|--------|---------------------------|
| R1 | Security | **BLOCKER** GitHub PAT present in local `origin` URL (confirmed `.git/config:12`) + exposed in chat → credential compromise. | Critical | High | owner-action | Revoke/rotate token now; switch remote to SSH or credential manager. Not in tracked tree (no history rewrite needed). |
| R2 | Ads/Consent | **BLOCKER** Personalized ads in EEA/UK/**Switzerland** need a Google-certified (IAB TCF) CMP + Consent Mode v2 denied-by-default; the self-built banner is a placeholder and is **not acceptable** for ads. | High | High (if ads on) | open | Use a Google-certified CMP — **Google's own CMP within AdSense (Privacy & messaging / Funding Choices)** is recommended — before enabling ads. |
| R3 | Accuracy/Liability | **BLOCKER** Salary figures are estimates; reliance by users/employers → misrepresentation/consumer-protection exposure. | High | Medium | open | Prominent "estimate/informational/no-reliance/as-is" disclaimer on every salary page + Terms; surface methodology, sources, last-updated. |
| R4 | Data license | **BLOCKER** UNDP HDI reuse terms **UNVERIFIED**. (flagcdn ToS risk removed — flags now self-hosted, R7.) | High | Medium | open | Confirm UNDP commercial-reuse terms; else replace/remove. Registry marks `licenseVerifiedByAgent:false`. |
| R5 | Legal pages | **BLOCKER** Legal pages are unreviewed drafts, English-only live, no explicit disclaimer/attribution/controller identity. | High | High | open | Legal review; publish finalized + translated pages; add disclaimer + data-source attribution + copyright. |
| R6 | Trademark | **BLOCKER** No trademark search performed; availability/conflict **UNVERIFIED**. A real clearance must cover **confusingly-similar names and unregistered (common-law) commercial use**, not only exact registry matches. | High | Unknown | owner-action | Professional clearance search (similar marks + common-law use) before heavy brand investment; see TRADEMARK_REVIEW.md. |
| R7 | Privacy | flagcdn.com leaked visitor IP/user-agent to a third party with no consent gate. | Medium | High | **resolved 2026-12-09** | Flags self-hosted (flag-icons, MIT) under `public/flags`; flagcdn removed from CSP. No third-party flag request remains. |
| R8 | Privacy | Vercel processes server logs incl. IP; must be disclosed and covered by a DPA. | Medium | High | owner-action | Confirm Vercel plan/DPA; disclose processor in Privacy Policy. |
| R9 | Privacy/Identity | No legal entity / data-controller identity provided. Must NOT be invented. | Medium | High | owner-action | Owner decides entity or named-individual controller; provide real contact. |
| R10 | OSS license | LGPL-3.0 (`sharp`/libvips) and MPL-2.0 (`lightningcss`, dev) present. | Low | Low | mitigated | Unmodified dynamic lib / build-only; obligations met. Ship THIRD_PARTY_NOTICES.md; keep SBOM current (CI). No app-source obligation. |
| R11 | Security | No security headers/CSP previously. | Medium | — | mitigated | Phase B added CSP+HSTS+XCTO+XFO+Referrer+Permissions+COOP (verified served). |
| R12 | Privacy | No GPC handling. | Low | Medium | mitigated | Phase B: consent banner now auto-declines on a GPC signal. |
| R13 | Data governance | No gate preventing an unapproved/prohibited source entering production data. | Medium | Low | mitigated | Phase B: `source_registry.json` + `validate_sources.py` + CI gate. |
| R14 | Accessibility | WCAG 2.2 AA not verified (contrast, focus, reduced-motion, chart color-only meaning). | Medium | Medium | open | Run axe + manual keyboard/SR pass in QA; fix; do not claim conformance until verified. |
| R15 | CI/Secrets | Future accidental secret commit or brand regression. | Medium | Low | mitigated | Phase B: `compliance_check.py` scans for brand/trackers/secret patterns in CI. |
| R16 | Ads policy | `ads.txt` missing (required for AdSense). | Low | — | open | Add `ads.txt` with real publisher ID when AdSense approved (not before). |
| R17 | Copyright | No site copyright notice / content-license decision. | Low | Medium | open | Owner chooses content license; add copyright notice. |
| R18 | Data accuracy | UNDP license string in `dataset.json` meta ("CC BY 3.0 IGO") asserted but unverified. | Low | Medium | open | Confirm and correct meta string if needed (tie to R4). |
| R19 | Privacy/Ops | **BLOCKER** No MX record for `salarycompare.ai` (only SOA, Vercel DNS) → the sole published contact `hello@salarycompare.ai` cannot receive mail, breaking the GDPR/CCPA rights channel promised in the Privacy Policy. | High | High | owner-action | Provision MX / email forwarding (or a working form). Verify with `nslookup -type=mx` + a test email. (legal-compliance review 2026-12-09) |
| R20 | Privacy | flagcdn.com not disclosed as a third-party recipient in the Privacy Policy (which lists only Vercel), while it received visitor IP+UA. | Medium | High | **resolved 2026-12-09** | Moot — flags self-hosted (R7). No undisclosed third-party recipient remains. |
| R21 | Accuracy | Optional display-currency selector converts US$ estimates at World Bank official period-average rates (2023–2024); high-devaluation currencies (e.g. ARS, TRY, ETB) may differ materially from today's market rate. | Medium | Medium | **open — accepted with disclosure** | `money.fxNote` (12 locales) shown in the selector, under the explorer and at the top of every content page whenever a non-US$ currency is active; names the rate years and that market rates may differ. Converted values rounded to 3 significant digits; PPP values stay US$; Iran forced to US$. Copy that said "annual USD" reworded. Revisit (force to US$ or refresh rates) if a currency's official rate is shown to be unrepresentative. |
| R22 | Privacy | Cookie Policy / Privacy Policy storage inventory omitted newer local-storage keys (currency, period, comparison selections). | Medium | High | **resolved 2026-12-09** | Cookie Policy and Privacy Policy updated; `PRIVACY_INVENTORY.md` lists `salarymap.currency` / `salarymap.period`. Default currency inferred on-device, no network call; strictly-necessary first-party storage (no consent required per legal-compliance review). |

## Summary

- **Blockers before monetization/launch:** R1, R2, R3, R4, R5, R6.
- **Owner actions:** R1, R6, R8, R9 (+ approvals for R3/R4/R5).
- **Already mitigated on this branch (reversible):** R10, R11, R12, R13, R15.
- **Open technical (pending approval to act):** R7 (self-host flags), R14 (a11y),
  R16/R17 (ads.txt, copyright).
