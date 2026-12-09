# Data Source Licenses

Date: 2026-12-09 · Human-readable companion to `data/source_registry.json`.
Not legal advice. Items marked **UNVERIFIED** need owner/legal confirmation.

The ETL approval gate (`scripts/validate_sources.py`, enforced in CI) blocks
production publication of any source that is not `approved` / `approved-with-
conditions` and attributed.

## In production (`data/dataset.json`)

### World Bank — World Development Indicators
- Series: `NY.GNP.PCAP.PP.CD`, `PA.NUS.PPP`, `PA.NUS.FCRF`.
- License: **CC BY 4.0** (World Bank Open Data). Commercial use + redistribution +
  derivatives permitted **with attribution**. *Agent-verified: yes.*
- Attribution: "Source: World Bank, World Development Indicators (CC BY 4.0)."
- `PA.NUS.FCRF` is also used (2026-12-09) for the optional display-currency
  selector (`data/currencies.json`, built by `scripts/build_currencies.py`):
  USD estimates are converted for display only, with an on-page note that rates
  are official period averages and market rates may differ. Iran is shown in US$
  only (official rate unrepresentative); PPP-adjusted values always stay in US$.

### UNDP — Human Development Index
- Dataset: HDR composite indices.
- License: **stated CC BY 3.0 IGO — UNVERIFIED.** The exact HDRO data-usage terms
  were **not** independently confirmed. **Confirm commercial-reuse terms before
  launch** (risk R4/R18). *Agent-verified: no.*
- Attribution: "Source: UNDP Human Development Report Office (HDI)."

### US Bureau of Labor Statistics — OEWS (May 2023)
- Field: `A_MEDIAN` national median wages.
- License: **U.S. Government work, not protected by U.S. copyright (17 U.S.C.
  §105)** — effectively public domain; reuse permitted. *Agent-verified: yes.*
- Condition: **must not state or imply BLS/government endorsement.** Citation
  requested. Attribution: "Source: U.S. Bureau of Labor Statistics, OEWS."

### ILOSTAT — median monthly earnings by occupation (PENDING, branch `feat/ilo-anchored-model`)
- Dataflow `DF_EAR_EMTM_SEX_OCU_CUR_NB` (ISCO-08 major groups, US$), fetched by
  `scripts/build_ilo.py` → `data/ilo_earnings.json`.
- License: **CC BY 4.0** (ILO open access policy for data published from 3 May
  2023, https://www.ilo.org/rights-and-permissions). *Agent-verified: yes.*
- Use: derived ratio only (group pay ÷ all-occupation pay, relative to the US)
  that tilts the GNI-based estimate per occupation group. No ILOSTAT value is
  published directly. Attribution + "modified" notice in the Sources block.
- Condition: must not imply ILO endorsement; ILO name/logo not used as branding.

## Runtime third-party content
### Country flags — flag-icons (MIT), self-hosted
- Flag SVGs are vendored into `public/flags/` from the **flag-icons** package
  (MIT) by `scripts/gen_flags.mjs`. Served from our own origin → no runtime
  third-party request, no visitor IP/UA leak (R7/R20 resolved). See
  `ASSET_LICENSES.md` + `THIRD_PARTY_NOTICES.md`.

### flagcdn.com — flag images (REMOVED 2026-12-09)
- Flags themselves are public-domain/uncopyrightable in most jurisdictions; the
  CDN is offered free including commercial use. **ToS UNVERIFIED** (*agent-verified:
  no*). **Privacy:** leaks visitor IP/UA with no consent gate (R7) — recommend
  self-hosting.

## Benchmark only (not published figures; `feat/salary-reliability` branch)
### Eurostat — Structure of Earnings Survey (`earn_ses_annual`)
- License: **Eurostat free reuse with attribution** (Commission Decision
  2011/833/EU). *Agent-verified: yes.* Used solely to score model accuracy; no
  Eurostat figures are published as salaries. Attribution required if surfaced.

## Prohibited sources (never scraped / used)
Glassdoor, Levels.fyi, PayScale, Numbeo, LinkedIn — proprietary; ToS prohibit
scraping/commercial reuse. Recorded in `data/source_registry.json` → `prohibited`.

## Planned/candidate sources (NOT integrated — licenses UNVERIFIED)
OECD, UK ONS (Nomis/OGL v3), Statistics Canada, Singapore MOM
(data.gov.sg), Israel CBS. Each must be license-verified and added to the registry
as `approved` before any production use.
