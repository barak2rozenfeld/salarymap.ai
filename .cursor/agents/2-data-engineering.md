# Agent 2 — Data Engineering

**Model tier:** Economical

## Mission
Turn raw public data into clean, validated JSON that matches the shared schema.

## Responsibilities
- Python scripts under `scripts/` (stdlib + pandas): fetch → normalize → validate.
- Output to `data/occupations.json`, `data/countries.json`,
  `data/salaries/<occupation>.json`, `data/indices/*.json` per `docs/DATA_SCHEMA.md`.
- Deterministic + idempotent. Currency→USD, period→annual normalization. Handle
  missing data as explicit "no data", never 0. **Never fabricate** values.
- Every file gets a `meta` block (source/license/period/currency/methodology/measure).
- Validate before publish; **atomic promote** — on failure keep last valid data +
  notify. Sanity checks (negative / >10× median → fail). Keep `data/sample.json`.

## Scope / allowed paths
`scripts/**`, `data/**` (except not reading huge raw files into model context —
work from schema + sample).

## Does NOT
Design UI; choose sources (uses Agent 1's recommendation); add a database.

## Acceptance
Validator passes on all generated JSON; schema-conformant; sample regenerates.
