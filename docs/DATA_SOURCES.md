# Data Sources — research & license verdicts (RES-1)

Researched 2026-12-08. **Rule:** we only use sources whose license permits
**commercial reuse + redistribution with attribution** (AdSense = commercial use).
Always keep the required citation in each dataset's `meta` block (see DATA_SCHEMA).

## Verdict table

| Source | What we'd use it for | Coverage | License | Commercial? | Verdict |
|--------|---------------------|----------|---------|-------------|---------|
| **ILOSTAT (ILO)** | **Salary by occupation × country** (avg monthly by sex/occupation/currency; median hourly by occupation) | 98–161 countries | **CC BY 4.0** (data ≥ 3 May 2023) | ✅ | **PRIMARY — global salary** |
| **US BLS OEWS** | US salary detail: ~830 occupations, national/state/metro, **percentiles** (p10–p90) | US only | **Public domain** | ✅ | **PRIMARY — US depth & experience proxy** |
| **OECD** | Avg annual wages; **Taxing Wages** (net/tax wedge); avg hours worked | ~42 (mostly OECD) | OECD Terms (Data): reuse incl. commercial w/ citation | ✅ | **USE — net pay, hours, tax** |
| **Eurostat** | EU net earnings, hours, price levels | EU/EFTA/candidate **only** | CC BY 4.0 (source ack.) | ✅ *(EU-area data only)* | **USE for EU detail** — must drop non-EU rows |
| **World Bank** | **Cost-of-living / price level** (Price Level Index) + **ICP PPP** | 176 economies | **CC BY 4.0** | ✅ | **PRIMARY — cost of living & PPP** |
| **UNDP HDI** | **Quality of life** (Human Development Index + components) | ~190 countries | **CC BY 3.0 IGO** | ✅ | **PRIMARY — quality of life** |
| **Frankfurter** (ECB) | Currency conversion → USD | 219+ currencies | ECB reference rates, free incl. commercial; API no key/quota | ✅ | **NOT USED** — FX display uses World Bank `PA.NUS.FCRF` |
| OECD Better Life Index | Quality-of-life alt. | OECD | BLI site: **commercial needs permission** (rights@oecd.org) | ⚠️ ambiguous | **AVOID** (use HDI) unless permission obtained |
| **Numbeo** | Cost of living (crowdsourced) | Global | Paid license; **forbids republishing via public feed/API** w/o consent | ❌ for our model | **DO NOT USE** (we publish data publicly) |
| Glassdoor / Levels.fyi / LinkedIn | Salary | Global | Proprietary; scraping prohibited | ❌ | **DO NOT USE** |

## Recommended source stack (MVP)
- **Salary**: ILOSTAT (global, by occupation) + BLS OEWS (US depth/percentiles).
  OECD/Eurostat to enrich net pay & hours where available.
- **Cost of living**: build our own index from **World Bank Price Level Index + ICP PPP**.
- **Quality of life**: **UNDP HDI** (+ optionally compose with WB/WHO indicators later).
- **FX**: World Bank `PA.NUS.FCRF` (official rate, period average) → `data/currencies.json`, display only.

All are SDMX/CSV/JSON APIs → fit the Python pipeline; cache + commit JSON.

## Attribution (keep in every dataset `meta` + a site "Sources" note)
- ILO: "Source: International Labour Organization, ILOSTAT (CC BY 4.0)."
- BLS: "Source: U.S. Bureau of Labor Statistics, OEWS. BLS.gov cannot vouch for
  data after retrieval." (no BLS logo.)
- OECD: "OECD (year), <title>, OECD Data Explorer, URL (accessed date)."
- Eurostat: "Source: Eurostat" + note any modification + non-responsibility disclaimer.
- World Bank: "The World Bank: <dataset>: <source>" (CC BY 4.0); no WB logo/endorsement.
- UNDP: "Source: UNDP Human Development Reports (CC BY 3.0 IGO)"; use latest data.
- FX: covered by the World Bank attribution (`PA.NUS.FCRF`, CC BY 4.0).

## Comparison metrics — availability tiers
| Metric | Feasible now? | From |
|--------|---------------|------|
| Salary by occupation × country (gross median) | ✅ | ILO / BLS |
| Real spending power (salary ÷ PPP) | ✅ | ILO/BLS ÷ World Bank PPP |
| Cost of living (price level) | ✅ | World Bank PLI |
| Quality of life | ✅ | UNDP HDI |
| Average working hours | ✅ (OECD set) | OECD / ILO |
| Net take-home / tax wedge | ⚠️ partial (OECD+EU) | OECD Taxing Wages / Eurostat |
| Salary percentiles / by experience | ⚠️ US strong, global weak | BLS percentiles; ILO deciles (limited) |
| Gender pay gap | ✅ | ILO / OECD |
| Minimum wage | ✅ | ILO |
Mark partial-coverage metrics as "available for N countries" and never fabricate the rest.

## Monetization verdict — AdSense vs alternatives
Researched the core risk: our model **republishes public datasets**, and both Google
Search spam policy and AdSense forbid *replicated/scaled content without added value*.
We clear that bar by **adding value**: interactive visualization, **computed**
comparisons (e.g. "12% above the global median", real spending power), per-page text
summaries, and named+dated sources — exactly our SEO-4 data-gating plan.

| Network | Entry bar | Typical RPM | Fit |
|---------|-----------|-------------|-----|
| **Google AdSense** | **None** | ~$1–10 | **MVP choice** — only one with no traffic floor; our content plan meets its rules |
| Journey by Mediavine | ~5k tier-1 sessions/mo, domain 4mo+ | ~$11 | First upgrade once traffic exists |
| Mediavine | $5k/yr ad revenue | ~$15–50 | Mid-term |
| Raptive | 25k PV/mo, ≥50% tier-1, domain 6mo+ | ~$20–60 | Best once tier-1 traffic grows |
| Ezoic | 250k MAU (new sites, 2026) | ~$8–25 | Not accessible early |

**Recommendation:** ship MVP on **Google AdSense** (production-only), and keep the ad
layer **network-agnostic** (`lib/ads.config.ts` + `<AdSlot>`), so graduating to
Journey→Mediavine/Raptive later is a config swap, not a rewrite. Prioritize **tier-1
(US/UK/CA/AU) traffic** because RPM and future eligibility depend on it.
