#!/usr/bin/env python3
"""
Build data/benchmark.json — an INDEPENDENT, official, held-out benchmark of
occupational earnings used to score the salary model (never used as model input).

Source (verified reachable + licensed for reuse with attribution):
  Eurostat Structure of Earnings Survey, dataset `earn_ses_annual`
  "Structure of earnings survey - annual earnings", reference year 2018.
  Median (MED_E_EUR) + 1st/9th decile (D1/D9) gross annual earnings,
  full-time (worktime=FT), all NACE except public admin (B-S_X_O),
  both sexes (T), all ages (TOTAL), by ISCO-08 major group (OC1..OC9).
  https://ec.europa.eu/eurostat/databrowser/view/earn_ses_annual
  License: Eurostat free reuse with attribution.

EUR->USD uses the World Bank official exchange rate (PA.NUS.FCRF, euro area)
for the SAME reference year — documented, not guessed.

Granularity note: SES annual earnings are published only at ISCO 1-digit major
group here, so this benchmark validates CROSS-COUNTRY LEVELS per occupational
group (exactly where the PPP/cost double-count error lives). Detailed-occupation
cross-country validation is expanded in Phase 2 (ILOSTAT / StatCan / MOM).
"""
import json
import os
import sys

from etl_common import ROOT, fetch_json, write_atomic

# `py scripts/build_benchmark.py 2022` → data/benchmark_2022.json; default 2018 → data/benchmark.json
YEAR = int(sys.argv[1]) if len(sys.argv) > 1 else 2018
OUT = os.path.join(ROOT, "data", "benchmark.json" if YEAR == 2018 else f"benchmark_{YEAR}.json")

# Eurostat geo code -> our ISO2 where they differ
GEO_FIX = {"EL": "GR", "UK": "GB"}
# aggregates / non-countries to skip
SKIP_GEO = {"EU27_2020", "EU28", "EU27_2007", "EA", "EA19", "EA18", "EU"}

SES_URL = (
    "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/earn_ses_annual"
    "?format=JSON"
    "&indic_se=MED_E_EUR&indic_se=D1_E_EUR&indic_se=D9_E_EUR"
    "&worktime=FT&nace_r2=B-S_X_O&sex=T&age=TOTAL"
    + "".join(f"&isco08=OC{i}" for i in range(1, 10))
    + f"&time={YEAR}"
)
FX_URL = (
    "https://api.worldbank.org/v2/country/DEU/indicator/PA.NUS.FCRF"
    f"?format=json&per_page=100&date={YEAR}:{YEAR}"
)


def decode_jsonstat(j):
    """Yield (dict_of_dim_codes, value) for every populated cell."""
    ids = j["id"]
    sizes = j["size"]
    dims = j["dimension"]
    # position -> code for each dimension
    pos2code = []
    for d in ids:
        idx = dims[d]["category"]["index"]
        inv = {v: k for k, v in idx.items()}
        pos2code.append(inv)
    # row-major strides
    strides = [1] * len(sizes)
    for i in range(len(sizes) - 2, -1, -1):
        strides[i] = strides[i + 1] * sizes[i + 1]
    for flat_str, val in j["value"].items():
        flat = int(flat_str)
        codes = {}
        for di, d in enumerate(ids):
            pos = (flat // strides[di]) % sizes[di]
            codes[d] = pos2code[di][pos]
        yield codes, val


def main():
    print("Fetching Eurostat SES annual earnings by ISCO major group…")
    ses = fetch_json(SES_URL)
    print("Fetching World Bank EUR/USD exchange rate (PA.NUS.FCRF, euro area)…")
    fx = fetch_json(FX_URL)
    fx_rows = [r for r in (fx[1] or []) if r.get("value") is not None]
    eur_per_usd = float(fx_rows[0]["value"])  # LCU(EUR) per 1 USD
    print(f"  EUR per USD ({YEAR}) = {eur_per_usd:.4f}  -> 1 EUR = {1/eur_per_usd:.4f} USD")

    # collect per (geo, isco): {MED, D1, D9}
    cells = {}
    for codes, val in decode_jsonstat(ses):
        geo = codes["geo"]
        if geo in SKIP_GEO or len(geo) > 3:
            continue
        iso2 = GEO_FIX.get(geo, geo)
        isco = codes["isco08"]
        key = (iso2, isco)
        cells.setdefault(key, {})[codes["indic_se"]] = val

    out = []
    for (iso2, isco), v in sorted(cells.items()):
        med_eur = v.get("MED_E_EUR")
        if med_eur is None:
            continue
        d1 = v.get("D1_E_EUR")
        d9 = v.get("D9_E_EUR")
        to_usd = lambda e: round(e / eur_per_usd) if e is not None else None
        out.append({
            "country": iso2,
            "iscoMajor": isco,
            "medianUsd": to_usd(med_eur),
            "p10Usd": to_usd(d1),
            "p90Usd": to_usd(d9),
            "medianOriginal": med_eur,
            "currency": "EUR",
            "statistic": "median",
            "gross": True,
            "scope": "full-time, NACE B-S excl. public admin, all ages, both sexes",
            "referenceYear": YEAR,
            "source": "Eurostat",
            "datasetId": "earn_ses_annual",
            "sourceUrl": "https://ec.europa.eu/eurostat/databrowser/view/earn_ses_annual",
            "license": "Eurostat free reuse with attribution",
            "fx": {"eurPerUsd": round(eur_per_usd, 4), "source": "World Bank PA.NUS.FCRF", "year": YEAR},
        })

    dataset = {
        "meta": {
            "purpose": "Independent official benchmark for salary-model evaluation (held-out; never a model input).",
            "granularity": "ISCO-08 major group (1-digit) x country",
            "statistic": "median gross annual earnings, full-time",
            "referenceYear": YEAR,
            "sources": [
                {"id": "eurostat", "dataset": "earn_ses_annual",
                 "url": "https://ec.europa.eu/eurostat/databrowser/view/earn_ses_annual",
                 "license": "Eurostat free reuse with attribution"},
                {"id": "worldbank", "indicator": "PA.NUS.FCRF",
                 "url": "https://data.worldbank.org/indicator/PA.NUS.FCRF", "license": "CC BY 4.0"},
            ],
        },
        "cells": out,
    }
    write_atomic(OUT, json.dumps(dataset, ensure_ascii=False, indent=2))
    countries = sorted({c["country"] for c in out})
    print(f"\nWrote {OUT}")
    print(f"Benchmark cells: {len(out)}  countries: {len(countries)}  groups: "
          f"{len(set(c['iscoMajor'] for c in out))}")
    print("Countries:", ", ".join(countries))


if __name__ == "__main__":
    main()
