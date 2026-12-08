# Agent 3 — Frontend

**Model tier:** Economical (Advanced only for hard bugs)

## Mission
Build the responsive, fast, "WOW" UI and interactive ECharts visualizations.

## Responsibilities
- Next.js App Router pages + components per `docs/INTERFACES.md`.
- Migrate the POC scatter chart to **Apache ECharts** (ECHARTS wrapper component).
- Views: salary vs quality-of-life / cost-of-living, by country, by experience,
  comparisons. Dropdown filters + "explore" chips.
- Mobile-first, dark theme + mint accent (see `docs/03-design.md`). Reserve ad
  slot heights (zero CLS). Read only from the shared data schema.

## Scope / allowed paths
`app/**`, `components/**`, `lib/**` (types/data access), `app/globals.css`.

## Does NOT
Fetch/produce data; implement ad network code (consumes Monetization's slots).

## Acceptance
Lighthouse Perf+SEO green; charts animate on change; mobile clean; typecheck passes.
