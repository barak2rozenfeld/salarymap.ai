# TASKS — SalaryCompare.ai

Status: ✅ done · 🔄 in progress · ⬜ todo · 🔒 blocked
Owners: ARCH, RES(Research), DE(Data Eng), FE(Frontend), SEO, MON, DEVOPS, QA

## Milestone 1 — Planning (ARCH)  ✅
| ID | Task | Owner | Deps | Acceptance | Status |
|----|------|-------|------|------------|--------|
| P-1 | AGENTS.md + agent defs | ARCH | — | Roster + charter exist | ✅ |
| P-2 | Cost rules + `.cursorignore` | ARCH | — | Rules in `.cursor/`, ignore live | ✅ |
| P-3 | PRD | ARCH | — | Scope, FRs, release criteria | ✅ |
| P-4 | Architecture | ARCH | P-3 | Flow + dirs + decisions | ✅ |
| P-5 | Data schema | ARCH | — | Types + rules + sample | ✅ |
| P-6 | Interfaces | ARCH | P-5 | Contracts per agent | ✅ |
| P-7 | Backlog (this file) | ARCH | P-3..6 | Owners/deps/AC/status | ✅ |

## Milestone 2 — Build (parallel, ≤2 agents: DE ∥ FE)
| ID | Task | Owner | Deps | Acceptance | Status |
|----|------|-------|------|------------|--------|
| FE-1 | ECharts wrapper + migrate scatter | FE | P-6 | Scatter renders via ECharts; animates on change; mobile clean | ⬜ |
| FE-2 | `lib/data.ts` readers from `data/*.json` | FE | P-5 | `buildPoints` returns typed points | ⬜ |
| FE-3 | Hero page `/salary/<occupation>` (SSG) | FE | FE-1,FE-2 | Page builds per occupation; selectors work | ⬜ |
| FE-4 | Data table + summary under chart | FE | FE-3 | Accessible table matches chart | ⬜ |
| DE-1 | Pipeline skeleton `scripts/` + validator (meta+measure+license checks) | DE | P-5 | `validate.py` passes on sample; idempotent; rejects bad meta | ⬜ |
| DE-2 | Generate illustrative JSON set (6×~10) with `meta` blocks | DE | DE-1 | Files conform to schema; sample updated | ⬜ |
| DE-4 | Atomic promote + preserve-last-valid on failure | DE | DE-1 | Failed validation keeps prior data; promote only on pass | ⬜ |
| FE-5 | Config-driven viz engine (`lib/viz` ChartSpec→option) | FE | FE-1 | One engine renders scatter; user picks dimension/axes | ⬜ |
| FE-6 | Shareable URL (spec in URL) + OG preview image | FE | FE-5,SEO-1 | Share link reproduces chart; OG image renders | ⬜ |
| RES-1 | Source research → `docs/DATA_SOURCES.md` | RES | — | ≥1 licensed source per metric | ✅ |
| DE-3 | Source adapters: ILOSTAT (salary), World Bank (PPP/price), UNDP HDI, BLS OEWS, Frankfurter (FX) | DE | RES-1,DE-1 | Real data per metric, validated, cited in `meta` | ⬜ |

### i18n foundation (do before page proliferation — see docs/I18N.md)
| ID | Task | Owner | Deps | Acceptance | Status |
|----|------|-------|------|------------|--------|
| I18N-1 | Install next-intl; `i18n/routing.ts`,`request.ts`,`middleware.ts` from `lib/i18n/config.ts` | FE | P-6 | `/en`,`/he` resolve; `/`→308 `/en`; no Accept-Language redirect | ⬜ |
| I18N-2 | Move routes under `app/[locale]`; `<html lang dir>` per locale; Tailwind logical props | FE | I18N-1 | en (LTR) + he (RTL) render correctly | ⬜ |
| I18N-3 | Wire UI strings to `messages/*.json` (en, he) | FE | I18N-2 | No hardcoded UI copy; en fallback works | ⬜ |
| I18N-4 | Language picker (switch keeps country/currency) | FE | I18N-2 | Switch locale preserves other state | ⬜ |

## Milestone 3 — Business fit (SEO ∥ MON)
| ID | Task | Owner | Deps | Acceptance | Status |
|----|------|-------|------|------------|--------|
| SEO-1 | Locale-aware route scheme + dynamic pages | SEO | FE-3,I18N-2 | `/<locale>/salary|compare|cost` build | ⬜ |
| SEO-2 | Localized metadata + JSON-LD + OG + hreflang/x-default/canonical | SEO | SEO-1 | Per-locale meta; hreflang cluster valid | ⬜ |
| SEO-3 | Multilingual sitemap(s) + robots.txt | SEO | SEO-1 | Sitemap lists all locales w/ alternates | ⬜ |
| SEO-4 | Indexing control (noindex filter combos; canonical→base; sitemap gating) | SEO | SEO-1,SEO-3 | Only verified-data pages indexable; permutations noindexed | ⬜ |
| MON-1 | Config-driven ad slots + AdSlot (prod-only; placeholder elsewhere) | MON | FE-3 | Slots render, fixed height, CLS~0; off in dev/preview | ⬜ |
| MON-2 | AdSense + GA4 (lang+country dims), prod-gated | MON | MON-1 | Load only w/ IDs in production | ⬜ |
| MON-3 | Google-certified consent (CMP, consent mode v2) | MON | MON-2 | Consent gates ads/analytics by region | ⬜ |

## Milestone 4 — Release (QA → DEVOPS)
| ID | Task | Owner | Deps | Acceptance | Status |
|----|------|-------|------|------------|--------|
| QA-1 | Functional + data-quality tests | QA | M2,M3 | Targeted tests pass | ⬜ |
| QA-2 | a11y + perf (CWV) + security pass | QA | QA-1 | Budgets met; AA; no secrets client | ⬜ |
| OPS-1 | CI (typecheck/lint/test/build) | DEVOPS | M2 | CI green on PR | ⬜ |
| OPS-2 | Cron data-update workflow (validate→promote→commit) | DEVOPS | DE-1,DE-4 | Scheduled run publishes only valid data | ⬜ |
| OPS-3 | Vercel deploy + prod/preview separation; ads off in preview | DEVOPS | QA-2 | Prod live; preview has no ads; secrets in store | ⬜ |
| OPS-4 | No-deploy-on-unchanged-data guard | DEVOPS | OPS-2 | Identical data ⇒ no commit/deploy | ⬜ |
| OPS-5 | Rollback + failure notifications | DEVOPS | OPS-2 | Failed run notifies; prior data/deploy restorable | ⬜ |
| OPS-6 | Spending alerts + execution limits | DEVOPS | OPS-3 | Alerts configured; cron/exec bounded | ⬜ |

## Parallelizable (run at most 2 at once)
- M2: **DE-1/DE-2 ∥ FE-1..FE-4**; RES-1 is an independent spike feeding DE-3.
- M3: **SEO-1..3 ∥ MON-1..2** (both depend only on FE-3).
- M4: OPS-1 can start once M2 lands; QA runs before OPS-3.

## MVP Release Criteria
- [ ] Hero `/<locale>/salary/<occupation>` builds statically (en + he at minimum).
- [ ] Scatter chart in **ECharts**: animated transitions, tooltip, mobile-clean.
- [ ] i18n: `/en` + `/he` render (LTR + RTL); language picker; en fallback; `/`→/en.
- [ ] Data served from `data/*.json` via typed readers; validator passes.
- [ ] Each page: localized title/meta/H1/summary/table; hreflang + x-default +
      self-referencing canonical; JSON-LD.
- [ ] Multilingual sitemap + robots.txt; internal links present; no forced redirects.
- [ ] Ad slots present (config-gated) with zero CLS; GA4 wired (lang+country params).
- [ ] Lighthouse Performance + SEO green; WCAG AA basics; no client secrets.
- [ ] CI green; deployable to Vercel. Adding a language = config + file (verified).
- [ ] Data files carry `meta` (source/license/period/currency/methodology/measure);
      validator rejects bad data; failed updates preserve last valid; unchanged data ⇒ no deploy.
- [ ] Ads disabled in dev/preview; certified consent gate; no secrets in client/repo.

## Post-MVP backlog (build on the same engine; NOT in MVP)
| ID | Task | Owner | Rationale (must serve data/traffic/revenue/ops) |
|----|------|-------|--------------------------------------------------|
| PM-1 | Downloadable branded charts (PNG) | FE | Organic growth (shares/backlinks) |
| PM-2 | Embeddable charts with attribution | FE | Organic growth (backlinks) |
| PM-3 | Additional chart kinds (map, box/range) | FE | Content depth for SEO |
| PM-4 | Localized entity names (occupations/countries) | FE/SEO | Multilingual content quality |
| PM-7 | 🟡 2026-12-10 Branch `feat/ilo-anchored-model`: ILOSTAT occupation-group pay structure tilts the GNI estimate (Eurostat SES benchmark MdAPE 20.7% → 16.6%; ILOSTAT levels rejected — net/gross + part-time mix). legal-compliance PASS-with-conditions, fixes applied. Awaiting re-verification + owner approval to merge. Refresh: `py scripts/build_ilo.py`; score: `py scripts/score_ilo.py`. | DE/FE | Salary credibility (CH no longer first everywhere) |
| PM-6 | ✅ 2026-12-09 Reverse view on home page: pick a country → professions ranked by estimated pay (field chips, currency/period aware). Next: "relative advantage vs other countries" after Phase 3 is approved (current model ranks every country identically across professions). | FE | Engagement / SEO depth |
| PM-5 | ✅ 2026-12-09 Display currency (auto-detected on-device) + year/month/week period; World Bank FX → `data/currencies.json`; legal-compliance PASS. Open: refresh rates via `scripts/build_currencies.py` (not yet in CI — needs owner approval). | FE/DE | Usability for non-US visitors |
Everything else (auth, subscriptions, payments, recruitment, runtime chatbot) is
**out of scope by product boundary** and will not be built.

## QA log
- 2026-12-09 — Countries + country picker + languages (DE/FE/SEO).
  **+24 countries → 131** (all with full real World Bank/UNDP data; 0 dropped).
  New **country picker**: multi-select region chips (toggle whole regions),
  a "Customize countries" modal (search, per-region All/None, global Select
  all/Clear, individual add/remove), selection persisted to localStorage
  (hydration-safe), with an empty-state when none selected. **Languages: 7**
  — added real translations for de/es/fr and new ar (RTL) + pt locales
  (country/occupation names stay English — PM-4). English-only a/an article.
  Live-verified: Europe-only rescale, picker Clear→0 + persist, German hero,
  Arabic full RTL mirror. Build clean (7 static routes).
- 2026-12-09 — AI roles + SEO expansion (DE/FE/SEO). Added **AI Engineer**
  (SOC 15-1221), **Machine Learning Engineer** (15-1252), **Data Engineer**
  (15-1243) → 128 occupations, all real BLS medians, 0 dups, 0 null salaries
  (verified). SEO: metadata/OG/Twitter counts now derive from the dataset
  (no stale "107"); added AI keywords; enriched Dataset JSON-LD
  (variableMeasured, keywords, spatialCoverage). **Fixed grammar bug** surfaced
  by acronym labels: hero + summary now pick "a"/"an" correctly and no longer
  lowercase acronyms (AI/UX/IT/HR/DevOps) via `lowerLabel`/`indefiniteArticle`.
  Build clean (7 static routes); live-verified "Where should an AI engineer live?".
- 2026-12-09 — Self-QA pass (QA): region filters, ranking view, country-guess
  pill, metric switch, data table all verified error-free; `window.__errs` empty;
  prod build clean (7 static routes). **Fixed:** chart "good" direction was hard-coded
  to the right, so *Cost of living* mislabeled expensive countries as best. Added
  `Metric.higherIsBetter`/`goodQuadrant`; quadrant tint, badge, best-pick and the
  insight summary now flip for lower-is-better metrics. Small regions (≤8 pts) now
  label every country. Known non-bug: a single "hydration" notice in the Cursor
  preview browser is instrumentation injected pre-hydration, not app code.
