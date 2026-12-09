# Salary Reliability Improvement — Progress

Status: Phases 0–2 merged into `main` (owner-approved for production, 2026-12-09).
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

## Phase 1 — Correct the calculation engine ✅

**Canonical engine** in `lib/data.ts` (single source of truth, full precision, round only for display):
- `pppSalaryRaw = usMedian × incomeFactor` → real purchasing power (international $, US base).
- `nominalSalaryRaw = pppSalaryRaw × (costOfLiving/60)` → market USD headline salary.
- Identity `nominalUSD = pppUSD × priceRatio`; purchasing power computed **once** (double-count removed).
- `salaryFor` now returns **nominal** (headline); `realSalaryFor` returns PPP; `buildTable.adjusted` = PPP.
- Removed magic constants (`0.4`, `1.2`, `/2600`); the "real spending power" axis is now the
  principled purchasing-power index `incomeFactor×100` (US = 100).
- Display rounding tightened $1,000 → $100 (fewer spurious ties). All tables/charts/country &
  profession/combo pages use the same engine (unchanged call sites — semantics corrected centrally).

**Measured improvement** (current vs improved, same 204 cells, `py scripts/score_model.py`):

| Metric | Current (PPP mislabeled) | Improved (nominal) |
|---|---|---|
| MdAPE | 73.0% | **20.7%** |
| MAE | $19,871 | **$7,419** |
| Systematic bias | +108.7% | **+16.0%** |
| Spearman (avg) | ~0.92 | **~0.96** |

Build clean (2,342 pages, ~2.4 min). Live spot-check: software engineer in Germany now
**$91,000 nominal** (was $119,000 PPP). Identical-ranking still `1` — structural (P2/P3), by design untouched here.

## Phase 2 — Official occupational data integration ✅ (license-clean scope)

**Scope decision (important).** The parallel compliance audit (`docs/compliance/DATA_LICENSES.md`,
`data/source_registry.json`) established that only **World Bank (CC BY 4.0)**, **US
BLS OEWS (US public domain)** and **Eurostat SES (free reuse w/ attribution)** have
licenses verified for commercial reuse. The other candidate occupational sources
(OECD, ILOSTAT, UK ONS/Nomis, StatCan, Singapore MOM, Israel CBS) are **license-
UNVERIFIED** and are therefore **not** integrated into production — doing so would
violate the project rule against accepting ambiguous licensing terms. They remain
registered as `unverified` and gated on owner/legal license confirmation.

**Completed (verified sources only):**
- **Occupational provenance** — production `data/dataset.json.meta` documents the
  occupational basis (BLS OEWS SOC-coded US medians) and the income/price inputs
  (World Bank). Every occupation carries its `soc` code.
- **Crosswalk** — `data/crosswalk_soc_isco.json` maps SOC major groups → ISCO-08
  (OC1–OC9), enabling cross-walking BLS occupations to the Eurostat ISCO benchmark.
- **Official occupational benchmark integrated** — Eurostat SES (`data/benchmark.json`,
  301 cells / 34 countries / 9 ISCO groups) is used as an independent, license-clean
  calibration/validation source (not published as salary figures).
- **Governance wired into the ETL** — `.github/workflows/update-data.yml` now runs
  `validate_dataset.py` (integrity) + `validate_sources.py` (license/approval gate)
  **before** publishing; a failure preserves the last valid dataset (nothing is
  committed/pushed).

**Gated on owner action (not blocking production):** confirm UNDP HDI and flagcdn
terms; obtain license confirmation for any additional national occupational source
before it can move from `unverified` → `approved` in the registry and be integrated.

## Phase 3+ — remaining (tracked, not in this release)
Country×occupation interaction model (removes the structural identical-ranking P1),
per-record confidence/provenance schema + UI transparency badges, and the final
benchmark report. These are the next milestone and do not block the current
production release, which ships the corrected Phase 1 engine + verified data.
