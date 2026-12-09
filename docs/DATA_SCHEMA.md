# Shared Data Schema — SalaryCompare.ai

Single source of truth for data shape. Both the Python pipeline (producer) and the
frontend (consumer) conform to this. All monetary values are **annual gross USD**
unless stated. Missing values are **omitted or `null`**, never `0`.

## Files
```
data/occupations.json          Occupation[]
data/countries.json            Country[]
data/indices/quality-of-life.json   IndexTable
data/indices/cost-of-living.json     IndexTable
data/salaries/<occupationId>.json    SalaryFile
data/sample.json               small example bundle (agent-readable)
```

## Dataset metadata (required on every data file)
Every `SalaryFile` and `IndexTable` carries a `meta` block for integrity/attribution:
```jsonc
"meta": {
  "source": "OECD",
  "sourceUrl": "https://…",
  "license": "CC-BY-4.0",            // must allow commercial use + AdSense
  "methodology": "Survey of full-time employees, annualized",
  "reportingPeriod": "2024",          // the period the numbers describe
  "currency": "USD",                  // original; normalized copy is USD
  "lastUpdated": "2026-12-08",        // when we ingested/validated
  "measure": { "basis": "gross", "statistic": "median", "scope": "base" }
}
```
### Salary measure taxonomy (never mix in a comparison)
- `basis`: `"gross" | "net"`
- `statistic`: `"median" | "mean"`
- `scope`: `"base" | "total"` (total = base + bonus/equity)
Comparisons only combine datasets with the **same** `measure`; otherwise the UI
labels the difference and does not plot them on one axis. Values are **normalized**
(currency→USD, period→annual) before any comparison.

## Types
```jsonc
// Occupation
{ "id": "software-engineer", "label": "Software Engineer",
  "category": "Technology", "iscoCode": "2512",
  "description": "Designs and builds software systems." }

// Country
{ "code": "CH", "name": "Switzerland", "iso3": "CHE",
  "currency": "CHF", "region": "Europe" }

// IndexTable (0–100; higher = better QoL / higher = more expensive CoL)
{ "metric": "quality-of-life",
  "meta": { "source": "Illustrative", "license": "N/A", "reportingPeriod": "2024",
            "currency": "N/A", "lastUpdated": "2026-12-08" },
  "values": { "CH": 84, "US": 46, "PT": 30 } }

// SalaryFile  (value semantics defined by meta.measure)
{ "occupationId": "software-engineer",
  "meta": { "source": "Illustrative", "license": "N/A", "reportingPeriod": "2024",
            "currency": "USD", "lastUpdated": "2026-12-08",
            "measure": { "basis": "gross", "statistic": "median", "scope": "base" } },
  "byCountry": {
    "CH": { "value": 142000, "min": 110000, "max": 185000,
            "byExperience": { "junior": 95000, "mid": 142000, "senior": 190000 } },
    "US": { "value": 135000 }
  } }
```

## Rules
- `id`/`code` are stable keys used in URLs; kebab-case ids, ISO-2 country codes.
- Every file carries a `meta` block (see above) for attribution/freshness.
- Validator enforces: valid `meta` (incl. `measure`, commercial-friendly license),
  known country codes, salary > 0 and < 10× metric median, index in [0,100],
  required keys present.
- **Never fabricate**: missing values are omitted/`null`, never interpolated or 0.
- Derived metric **real spending power** = salary adjusted by cost-of-living index
  (computed at read time, not stored).

## Publishing integrity (pipeline contract)
- Validate **before** publishing. A dataset is published only if the validator passes.
- **Preserve last known valid dataset**: the pipeline writes candidates to a temp
  location, validates, and only then promotes (atomic swap). On failure it keeps
  the previously committed data untouched and emits a failure notification.
- No publish ⇒ no deploy (DevOps skips deploy when `data/` is unchanged).

## Versioning
Promoted files overwrite previous; git history is the version trail. Breaking
schema changes require an Architect-approved bump noted here.
