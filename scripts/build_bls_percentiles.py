#!/usr/bin/env python3
"""
SalaryCompare.ai — BLS occupational wage-spread enricher (deterministic, idempotent).

Adds the REAL US occupational wage distribution SHAPE to each occupation in
data/dataset.json, WITHOUT touching any other value. For every SOC code we read
the BLS OEWS national percentiles (A_PCT10, A_PCT25, A_MEDIAN, A_PCT75, A_PCT90)
and store them as ratios relative to the median:

    spread = { p10, p25, p50, p75, p90 }   where pK = A_PCTk / A_MEDIAN  (p50 = 1.0)

The frontend scales this shape by each country's modelled median to show an
*illustrative* within-role spread. This is a MODEL, not a measurement: the shape
is US-specific and is labelled as such in the UI/methodology. No value is
fabricated — if any percentile is missing the occupation gets spread = null.

Run:  py scripts/build_bls_percentiles.py
"""
import io
import json
import os
import ssl
import urllib.request
import zipfile

UA = {"User-Agent": "Mozilla/5.0 SalaryCompareBot (+https://salarycompare.ai)"}
CTX = ssl.create_default_context()
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATASET = os.path.join(ROOT, "data", "dataset.json")
BLS_URL = "https://www.bls.gov/oes/special-requests/oesm23nat.zip"

PCTS = ["A_PCT10", "A_PCT25", "A_MEDIAN", "A_PCT75", "A_PCT90"]


def _num(raw):
    """Parse a BLS wage cell → int or None. '#' means >= $239,200/yr."""
    if isinstance(raw, (int, float)):
        return int(raw)
    if isinstance(raw, str):
        s = raw.replace(",", "").strip()
        if s == "#":
            return 239200
        if s.isdigit():
            return int(s)
    return None


def fetch_bls_percentiles():
    """Return {soc_code: {A_PCT10:..,A_PCT25:..,A_MEDIAN:..,A_PCT75:..,A_PCT90:..}}."""
    req = urllib.request.Request(BLS_URL, headers=UA)
    with urllib.request.urlopen(req, timeout=180, context=CTX) as r:
        blob = r.read()
    zf = zipfile.ZipFile(io.BytesIO(blob))
    name = next(n for n in zf.namelist() if n.lower().endswith(".xlsx"))
    import openpyxl

    wb = openpyxl.load_workbook(io.BytesIO(zf.read(name)), read_only=True, data_only=True)
    ws = wb.active
    rows = ws.iter_rows(values_only=True)
    header = [str(h).strip().upper() if h is not None else "" for h in next(rows)]
    ci = {h: i for i, h in enumerate(header)}
    code_i = ci.get("OCC_CODE")
    out = {}
    for row in rows:
        if code_i is None or code_i >= len(row) or not row[code_i]:
            continue
        code = str(row[code_i]).strip()
        rec = {}
        for col in PCTS:
            i = ci.get(col)
            rec[col] = _num(row[i]) if i is not None and i < len(row) else None
        out[code] = rec
    return out


def spread_from(rec):
    """Ratios relative to the median, or None if any percentile is missing/invalid."""
    if not rec:
        return None
    med = rec.get("A_MEDIAN")
    if not med or med <= 0:
        return None
    keys = [("p10", "A_PCT10"), ("p25", "A_PCT25"), ("p50", "A_MEDIAN"),
            ("p75", "A_PCT75"), ("p90", "A_PCT90")]
    out = {}
    for short, col in keys:
        v = rec.get(col)
        if not v or v <= 0:
            return None
        out[short] = round(v / med, 4)
    # sanity: monotone non-decreasing
    seq = [out["p10"], out["p25"], out["p50"], out["p75"], out["p90"]]
    if any(seq[i] > seq[i + 1] for i in range(len(seq) - 1)):
        return None
    return out


def main():
    with open(DATASET, encoding="utf-8") as f:
        dataset = json.load(f)

    print("Fetching BLS OEWS national percentiles…")
    bls = fetch_bls_percentiles()

    enriched = 0
    missing = []
    for occ in dataset["occupations"]:
        soc = occ.get("soc")
        rec = bls.get(soc) or bls.get((soc or "")[:-1] + "0")
        spread = spread_from(rec)
        occ["spread"] = spread
        if spread:
            enriched += 1
        else:
            missing.append(occ["id"])

    # Record the method in meta so provenance stays explicit.
    dataset["meta"]["spread"] = (
        "Per-occupation wage spread (p10/p25/p50/p75/p90) is the US BLS OEWS 2023 "
        "national percentile shape expressed as ratios to the median. The frontend "
        "scales this US shape by each country's estimated median to ILLUSTRATE typical "
        "within-role variation; it is modelled, US-derived and not measured locally."
    )

    with open(DATASET, "w", encoding="utf-8") as f:
        json.dump(dataset, f, ensure_ascii=False, indent=2)

    print(f"Enriched {enriched}/{len(dataset['occupations'])} occupations with real BLS spread.")
    if missing:
        print(f"No spread (left null) for {len(missing)}: {missing[:12]}{'…' if len(missing) > 12 else ''}")


if __name__ == "__main__":
    main()
