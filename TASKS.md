# TASKS — SalaryMap.ai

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
| DE-1 | Pipeline skeleton `scripts/` + validator | DE | P-5 | `validate.py` passes on sample; idempotent | ⬜ |
| DE-2 | Generate illustrative JSON set (6×~10) | DE | DE-1 | Files conform to schema; sample updated | ⬜ |
| RES-1 | Source research → `docs/DATA_SOURCES.md` | RES | — | ≥1 licensed source per metric | ⬜ |
| DE-3 | First real source adapter (post-RES-1) | DE | RES-1,DE-1 | Real data for 1 metric validated | 🔒 |

## Milestone 3 — Business fit (SEO ∥ MON)
| ID | Task | Owner | Deps | Acceptance | Status |
|----|------|-------|------|------------|--------|
| SEO-1 | Route scheme + dynamic pages | SEO | FE-3 | salary/compare/cost routes build | ⬜ |
| SEO-2 | Metadata + JSON-LD + OG images | SEO | SEO-1 | Unique meta; rich-results valid | ⬜ |
| SEO-3 | sitemap.xml + robots.txt | SEO | SEO-1 | Valid sitemap from data | ⬜ |
| MON-1 | Config-driven ad slots + AdSlot | MON | FE-3 | Slots render, fixed height, CLS~0 | ⬜ |
| MON-2 | AdSense + GA4 + consent (config-gated) | MON | MON-1 | Load only w/ IDs; consent works | ⬜ |

## Milestone 4 — Release (QA → DEVOPS)
| ID | Task | Owner | Deps | Acceptance | Status |
|----|------|-------|------|------------|--------|
| QA-1 | Functional + data-quality tests | QA | M2,M3 | Targeted tests pass | ⬜ |
| QA-2 | a11y + perf (CWV) + security pass | QA | QA-1 | Budgets met; AA; no secrets client | ⬜ |
| OPS-1 | CI (typecheck/lint/test/build) | DEVOPS | M2 | CI green on PR | ⬜ |
| OPS-2 | Cron data-update workflow | DEVOPS | DE-1 | Scheduled run commits JSON | ⬜ |
| OPS-3 | Vercel deploy + env config | DEVOPS | QA-2 | Prod build live; envs set | ⬜ |

## Parallelizable (run at most 2 at once)
- M2: **DE-1/DE-2 ∥ FE-1..FE-4**; RES-1 is an independent spike feeding DE-3.
- M3: **SEO-1..3 ∥ MON-1..2** (both depend only on FE-3).
- M4: OPS-1 can start once M2 lands; QA runs before OPS-3.

## MVP Release Criteria
- [ ] Hero `/salary/<occupation>` builds statically for all seeded occupations.
- [ ] Scatter chart in **ECharts**: animated transitions, tooltip, mobile-clean.
- [ ] Data served from `data/*.json` via typed readers; validator passes.
- [ ] Each page: unique title/meta, H1 question, summary, data table, JSON-LD.
- [ ] sitemap.xml + robots.txt generated; internal links present.
- [ ] Ad slots present (config-gated) with zero CLS; GA4 wired (stub ok).
- [ ] Lighthouse Performance + SEO green; WCAG AA basics; no client secrets.
- [ ] CI green; deployable to Vercel.
