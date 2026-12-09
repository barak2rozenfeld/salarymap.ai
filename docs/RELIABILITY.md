# Salary Reliability Improvement — Progress

Branch: `feat/salary-reliability` (do **not** merge to `main` without approval).
Concise, phase-by-phase log. See the audit in chat for the full problem analysis.

## Phase 0 — Baseline & Safety ✅ (in progress → complete)

**Safety**
- Dedicated branch `feat/salary-reliability`.
- Baseline snapshot: `data/baseline/dataset.baseline.json`, `data/baseline/benchmark_results.baseline.json`.
- Shared ETL helper `scripts/etl_common.py` (certifi-verified HTTPS, retry, atomic on-disk cache, atomic writes).

**Benchmark (independent, official, held-out — never a model input)**
- `scripts/build_benchmark.py` → `data/benchmark.json`.
- Source: **Eurostat SES `earn_ses_annual`** (2018), **median** gross **annual** earnings, full-time,
  NACE B-S excl. public admin, by **ISCO-08 major group** (OC1–OC9). EUR→USD via World Bank
  `PA.NUS.FCRF` (euro area, 2018 = 0.8468 EUR/USD). D1/D9 deciles kept as an evidence-based range.
- Coverage: **301 cells, 34 countries, 9 groups**. License: Eurostat free reuse w/ attribution.
- Granularity caveat: major-group only (the free SES annual table has no detailed ISCO). It validates
  **cross-country levels per group** — exactly where the PPP/cost double-count lives. Detailed-occupation
  cross-country validation expands in Phase 2 (ILOSTAT / StatCan / Singapore MOM).

**Validation / regression** — `scripts/validate_dataset.py`
- HARD (exit 1): JSON+meta+sources, unique codes/ids, numeric fields null-or->0 (never 0 for missing),
  cost/income bounds. SOFT (warn): null-salary count, identical-ranking flag, bias flag, drift vs baseline.
- Current state: **PASS** with 2 expected model flags (P1 ranking, +109% bias).

**Scoring** — `scripts/score_model.py` → `data/benchmark_results.json`
Metrics: MAE, MdAPE, bias (mean signed %), Spearman of per-group country ordering, identical-ranking diagnostic.

### Recorded baseline metrics (current model vs official benchmark)
| Metric | Value |
|---|---|
| Cells scored | 204 (6 groups × 34 countries) |
| **MAE** | **$19,913** |
| **MdAPE** | **74.1%** |
| **Systematic bias** | **+109.0%** (model overstates nominal pay ~2× — the PPP-as-nominal/double-count error) |
| Spearman (per group) | 0.90–0.95 (ordering ~right, levels wrong) |
| Distinct country orderings across 9 groups | **1** (proves P1: identical ranking for every profession) |

### Assets / size / build
- `data/dataset.json` 70.6 KB · `data/benchmark.json` 204.5 KB.
- Build: 2,342 static pages in ~2.1 min (prior measurement); no runtime external calls.

**Verdict:** safety net in place; the audit's two headline defects are now **measured**
(bias +109%, identical ranking = 1 ordering) and will be tracked against these numbers.

## Phase 1 — Correct the calculation engine (next)
Fix PPP/cost double-count; separate nominal / PPP / purchasing-power; one canonical engine;
remove magic constants; full internal precision; GNI stays Tier-4 low-confidence fallback only.
