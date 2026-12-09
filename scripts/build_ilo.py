#!/usr/bin/env python3
"""
Build data/ilo_earnings.json — official occupational pay relativities per country.

Source: ILOSTAT (International Labour Organization), dataflow
DF_EAR_EMTM_SEX_OCU_CUR_NB — median monthly earnings of employees by sex,
occupation (ISCO-08 major group) and currency, in US$. CC BY 4.0 (ILO open
access policy, datasets published from 3 May 2023). https://ilostat.ilo.org

For each country we store pay RATIOS to the United States for the same year
(same source, same harmonisation, same currency), per ISCO-08 major group and
for all occupations. The site multiplies the BLS US median of each occupation
by its group's ratio; countries without ILOSTAT coverage keep the modelled
estimate. Ratios only — no ILOSTAT level is shown directly.

Deterministic + idempotent:  py scripts/build_ilo.py
Benchmark-only snapshot nearest a year (±1), e.g. to match Eurostat SES 2018:
  py scripts/build_ilo.py 2018   → data/ilo_earnings_2018.json (not used by the site)
"""
import csv
import io
import json
import os
import ssl
import sys
import urllib.request

from build_data import COUNTRIES

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TARGET = int(sys.argv[1]) if len(sys.argv) > 1 else None
OUT = os.path.join(ROOT, "data", f"ilo_earnings_{TARGET}.json" if TARGET else "ilo_earnings.json")
URL = ("https://sdmx.ilo.org/rest/data/ILO,DF_EAR_EMTM_SEX_OCU_CUR_NB/ALL?startPeriod=2015")
GROUPS = [str(i) for i in range(1, 10)]
MIN_GROUPS = 6          # fewer usable groups → use the all-occupations ratio only
GROUP_BOUNDS = (0.4, 2.5)  # a group ratio this far from the country total is treated as sampling noise
MIN_TOTAL = 0.01        # below 1% of the US median the survey is dominated by informal/partial pay


def fetch_rows():
    req = urllib.request.Request(URL, headers={
        "User-Agent": "Mozilla/5.0 SalaryCompareBot (+https://salarycompare.ai)",
        "Accept": "application/vnd.sdmx.data+csv;version=1.0.0"})
    with urllib.request.urlopen(req, timeout=300, context=ssl.create_default_context()) as r:
        return list(csv.DictReader(io.StringIO(r.read().decode("utf-8"))))


def main():
    print("Fetching ILOSTAT median monthly earnings by occupation (US$)…")
    rows = fetch_rows()
    val, src = {}, {}
    for r in rows:
        if r["SEX"] != "SEX_T" or r["CUR"] != "CUR_TYPE_USD" or not r["OBS_VALUE"]:
            continue
        ocu = r["OCU"].replace("OCU_ISCO08_", "")
        if ocu not in GROUPS and ocu != "TOTAL":
            continue
        k = (r["REF_AREA"], int(r["TIME_PERIOD"]))
        val.setdefault(k, {})[ocu] = float(r["OBS_VALUE"])
        src[k] = r["SOURCE"]

    by_country = {}
    for iso2, iso3, _name in COUNTRIES:
        if iso2 == "US":
            continue
        years = sorted((y for (c, y) in val if c == iso3 and "TOTAL" in val[(c, y)]
                        and "TOTAL" in val.get(("USA", y), {})), reverse=True)
        if not years:
            continue
        if TARGET:
            years = sorted((y for y in years if abs(y - TARGET) <= 1), key=lambda y: (abs(y - TARGET), -y))
            if not years:
                continue
        y = years[0]
        cv, uv = val[(iso3, y)], val[("USA", y)]
        total = cv["TOTAL"] / uv["TOTAL"]
        if total < MIN_TOTAL:
            continue
        groups = {}
        for g in GROUPS:
            if g in cv and g in uv and uv[g] > 0:
                r = cv[g] / uv[g]
                if GROUP_BOUNDS[0] <= r / total <= GROUP_BOUNDS[1]:
                    groups[g] = round(r, 4)
        by_country[iso2] = {"year": y, "source": src[(iso3, y)], "total": round(total, 4),
                            "groups": groups if len(groups) >= MIN_GROUPS else {}}

    ds = json.load(open(os.path.join(ROOT, "data", "dataset.json"), encoding="utf-8"))
    xw = json.load(open(os.path.join(ROOT, "data", "crosswalk_soc_isco.json"), encoding="utf-8"))["soc_major_to_isco"]
    occ_group = {}
    for o in ds["occupations"]:
        g = xw.get((o.get("soc") or "").split("-")[0])
        if g:
            occ_group[o["id"]] = g.replace("OC", "")

    out = {
        "_meta": {
            "purpose": "Derived pay relativities to the US per ISCO-08 major group; the site uses only the within-country group/total structure.",
            "source": "ILOSTAT, International Labour Organization — median monthly earnings of employees by sex, occupation and currency (DF_EAR_EMTM_SEX_OCU_CUR_NB), US$",
            "license": "CC BY 4.0",
            "url": "https://ilostat.ilo.org/data/",
            "attribution": "Source: International Labour Organization, ILOSTAT (CC BY 4.0). Modified: ratios to the US computed by SalaryCompare.ai.",
            "method": "ratio = country median / US median, same year, same currency (US$); per ISCO-08 major group when at least "
                      f"{MIN_GROUPS} groups are usable, else all occupations. Group ratios outside {GROUP_BOUNDS} x the country total are dropped as noise.",
            "limitations": "National sources differ (labour-force vs income surveys); 9 broad groups only, so occupations within a group share one ratio.",
            "nCountries": len(by_country),
        },
        "occupationGroup": dict(sorted(occ_group.items())),
        "byCountry": dict(sorted(by_country.items())),
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
        f.write("\n")
    yrs = sorted({v["year"] for v in by_country.values()})
    print(f"Wrote {OUT}: {len(by_country)} countries (years {yrs[0]}–{yrs[-1]}), "
          f"{sum(1 for v in by_country.values() if v['groups'])} with group ratios; "
          f"{len(occ_group)}/{len(ds['occupations'])} occupations mapped to a group.")
    missing = [c[0] for c in COUNTRIES if c[0] != "US" and c[0] not in by_country]
    print("No ILOSTAT coverage (model fallback):", " ".join(missing))


if __name__ == "__main__":
    main()
