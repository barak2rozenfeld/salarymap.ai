# System Architecture — SalaryMap.ai

## Principles
Static-first (SSG/ISR), lightweight, deterministic data pipeline, zero servers to
babysit, cheap to run.

## High-level flow
```
Public sources ──► Python pipeline (scripts/) ──► data/*.json (committed)
                        │  fetch · normalize · validate · FX→USD
                        ▼
              Next.js build (SSG/ISR) ──► static pages + sitemap + OG images ──► Vercel CDN
                        ▲                                           │
              GitHub Actions (cron) ───────────────────────────────┘  (scheduled refresh → commit → redeploy)

Client: ECharts render from embedded page data · AdSense + GA4 (config-gated)
```

## Components
- **Data pipeline** (`scripts/*.py`): source adapters → normalizer → validator →
  JSON writer. Idempotent. Emits `data/` + `data/sample.json`.
- **Data layer** (`lib/data.ts`, `lib/types.ts`): typed readers over `data/*.json`.
  No runtime DB; data is read at build time.
- **UI** (`app/`, `components/`): App Router pages, ECharts wrapper, selectors,
  ad slots, tables. Server components by default; charts are client components.
- **SEO layer** (`lib/seo/`, route files): metadata, sitemap, robots, JSON-LD, OG.
- **Monetization** (`components/ads`, `lib/ads.config.ts`): config-driven slots.
- **CI/CD** (`.github/workflows`, Vercel): build/test on PR; cron data refresh.

## Charting decision
**Apache ECharts** is the standard (per stack). A single `<EChart/>` wrapper
component owns lazy-loading and theming. The current POC (D3/framer-motion) is a
throwaway proof; migrating it to ECharts is task FE-1 (not a rewrite of logic,
a swap of the render layer).

## Directory structure (target)
```
app/            Next.js routes (hero, /salary, /compare, /cost-of-living, sitemap)
components/     EChart wrapper, selectors, chips, ads, tables, layout
lib/            types.ts, data.ts, seo/, ads.config.ts
data/           occupations.json, countries.json, salaries/, indices/, sample.json
scripts/        Python pipeline (fetch/normalize/validate)
tests/          QA tests
.github/workflows/  ci.yml, update-data.yml
docs/           PRD, ARCHITECTURE, DATA_SCHEMA, INTERFACES, sources, 00..07
.cursor/        rules/ + agents/
```

## Environments & config
- Env (Vercel + `.env.example`): `NEXT_PUBLIC_ADSENSE_CLIENT`,
  `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_ADS_ENABLED`, optional free-tier FX key.
- Ads/analytics load only when their IDs/flags are present.

## Non-functional
CWV budgets (LCP < 2.5s, CLS < 0.05, INP < 200ms), WCAG AA, no secrets client-side,
reproducible builds.
