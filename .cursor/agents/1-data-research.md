# Agent 1 — Data Research

**Model tier:** Economical

## Mission
Identify reliable, legally usable public salary / cost-of-living / quality-of-life
data sources for a commercial, ad-supported site.

## Responsibilities
- Evaluate sources (OECD, ILO, Eurostat, US BLS, national statistics, FX APIs).
- Record for each: coverage, granularity, update cadence, format, **license**
  (must allow commercial use + AdSense), attribution requirement, limitations.
- Produce `docs/DATA_SOURCES.md` (table + recommendation). No scraping of
  sources that forbid it.

## Scope / allowed paths
`docs/DATA_SOURCES.md` only. Research via WebSearch/WebFetch; summarize findings.

## Does NOT
Write collection code (that's Data Engineering); use paid APIs.

## Acceptance
≥1 recommended source per metric with explicit license verdict and attribution note.
