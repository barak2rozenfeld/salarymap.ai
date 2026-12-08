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
app/[locale]/   Locale-scoped routes (hero, salary, compare, cost-of-living)
app/            sitemap.ts, robots.ts, root redirect / → /en
components/     EChart wrapper, selectors, chips, ads, tables, layout, lang picker
lib/            types.ts, data.ts, seo/, ads.config.ts, i18n/config.ts
i18n/           routing.ts, request.ts (next-intl wiring)
messages/       en.json, he.json, de.json, ...  (static translations; add a lang here)
data/           occupations.json, countries.json, salaries/, indices/, sample.json
scripts/        Python pipeline (fetch/normalize/validate)
tests/          QA tests
.github/workflows/  ci.yml, update-data.yml
docs/           PRD, ARCHITECTURE, DATA_SCHEMA, INTERFACES, I18N, sources, 00..07
.cursor/        rules/ + agents/
middleware.ts   next-intl locale prefixing (localeDetection off — crawl-safe)
```

## Internationalization
Single domain with **language subdirectories** (`/en/`, `/he/`, …) via Next.js App
Router + **next-intl**. Data/components/charts are shared and language-agnostic;
only `messages/<locale>.json` differ. Supports 30+ languages via config + file,
no extra infra/DNS/deploys. Full spec in `docs/I18N.md`.

## Environments & config
- Env (Vercel + `.env.example`): `NEXT_PUBLIC_ADSENSE_CLIENT`,
  `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_ADS_ENABLED`, optional free-tier FX key.
- Ads/analytics load only when their IDs/flags are present.

## Non-functional
CWV budgets (LCP < 2.5s, CLS < 0.05, INP < 200ms), WCAG AA, no secrets client-side,
reproducible builds.
