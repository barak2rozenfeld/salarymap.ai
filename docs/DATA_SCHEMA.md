# Shared Data Schema — SalaryMap.ai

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
{ "metric": "quality-of-life", "source": "Illustrative", "updated": "2026-12",
  "values": { "CH": 84, "US": 46, "PT": 30 } }

// SalaryFile
{ "occupationId": "software-engineer",
  "currency": "USD", "source": "Illustrative", "updated": "2026-12",
  "byCountry": {
    "CH": { "grossMedian": 142000, "min": 110000, "max": 185000,
            "byExperience": { "junior": 95000, "mid": 142000, "senior": 190000 } },
    "US": { "grossMedian": 135000 }
  } }
```

## Rules
- `id`/`code` are stable keys used in URLs; kebab-case ids, ISO-2 country codes.
- Every file carries `source` + `updated` (YYYY-MM) for attribution/freshness.
- Validator enforces: known country codes, salary > 0 and < 10× metric median,
  index in [0,100], required keys present.
- Derived metric **real spending power** = salary adjusted by cost-of-living index
  (computed at read time, not stored).

## Versioning
Regenerated files overwrite previous; git history is the version trail. Breaking
schema changes require an Architect-approved bump noted here.
