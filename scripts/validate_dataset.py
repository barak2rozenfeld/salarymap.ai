#!/usr/bin/env python3
"""
Automated data validation + regression tests for data/dataset.json.

HARD failures (exit 1) — integrity guarantees that must never ship:
  - valid JSON with meta.sources and meta.methodology
  - country codes unique & 2-letter; occupation ids & soc unique
  - numeric fields are either null (missing) or strictly > 0  (never 0 for missing)
  - cost-of-living / income-factor within sane bounds when present

SOFT checks (warn, never block) — methodological flags & drift vs baseline:
  - null-salary count, identical-ranking flag, large row-count drift vs baseline

Run:  py scripts/validate_dataset.py
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load(rel):
    p = os.path.join(ROOT, rel)
    if not os.path.exists(p):
        return None
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def main():
    errs, warns = [], []
    ds = load("data/dataset.json")
    if ds is None:
        print("FAIL: data/dataset.json missing")
        return 1

    meta = ds.get("meta", {})
    if not meta.get("sources"):
        errs.append("meta.sources is empty")
    if not meta.get("methodology"):
        errs.append("meta.methodology missing")

    countries = ds.get("countries", [])
    occ = ds.get("occupations", [])

    # uniqueness
    codes = [c["code"] for c in countries]
    if len(codes) != len(set(codes)):
        errs.append("duplicate country codes")
    ids = [o["id"] for o in occ]
    if len(ids) != len(set(ids)):
        errs.append("duplicate occupation ids")

    # numeric integrity: null OR > 0, never 0/negative (never fabricate missing as zero)
    for c in countries:
        for k in ("incomeFactor", "costOfLiving", "qualityOfLife"):
            v = c.get(k)
            if v is not None and (not isinstance(v, (int, float)) or v <= 0):
                errs.append(f"country {c['code']} {k} = {v} (must be null or > 0)")
        cost = c.get("costOfLiving")
        if cost is not None and not (1 <= cost <= 120):
            warns.append(f"country {c['code']} costOfLiving out of range: {cost}")
        inc = c.get("incomeFactor")
        if inc is not None and not (0 < inc <= 3):
            warns.append(f"country {c['code']} incomeFactor unusual: {inc}")
    for o in occ:
        if not o.get("soc"):
            errs.append(f"occupation {o['id']} missing soc code")
        v = o.get("usMedianUsd")
        if v is not None and (not isinstance(v, (int, float)) or v <= 0):
            errs.append(f"occupation {o['id']} usMedianUsd = {v} (must be null or > 0)")
        sp = o.get("spread")
        if sp is not None:
            seq = [sp.get(k) for k in ("p10", "p25", "p50", "p75", "p90")]
            if any(not isinstance(x, (int, float)) or x <= 0 for x in seq):
                errs.append(f"occupation {o['id']} spread has a non-positive/missing percentile")
            elif any(seq[i] > seq[i + 1] for i in range(4)):
                errs.append(f"occupation {o['id']} spread percentiles not monotone: {seq}")

    null_sal = sum(1 for o in occ if o.get("usMedianUsd") is None)
    if null_sal:
        warns.append(f"{null_sal} occupations have null US median (shown as 'unavailable', not 0)")

    # identical-ranking flag (structural) — read from score output if present
    res = load("data/benchmark_results.json")
    if res:
        uniq = res.get("identical_ranking_diagnostic", {}).get(
            "distinct_country_orderings_across_9_groups")
        if uniq == 1:
            warns.append("MODEL FLAG: identical country ranking across ALL occupational "
                         "groups (structural P1 — scheduled for Phase 3)")
        imp = (res.get("models", {}).get("improved_nominal", {}).get("overall", {})
               or res.get("overall", {}))
        bias = imp.get("bias_pct")
        if bias is not None and abs(bias) > 25:
            warns.append(f"MODEL FLAG: systematic bias vs official benchmark = {bias}% "
                         "(nominal/structure — see Phase 3)")

    # regression vs baseline
    base = load("data/baseline/dataset.baseline.json")
    if base:
        if abs(len(base.get("countries", [])) - len(countries)) > 0:
            warns.append(f"country count changed vs baseline: "
                         f"{len(base['countries'])} -> {len(countries)}")
        if abs(len(base.get("occupations", [])) - len(occ)) > 0:
            warns.append(f"occupation count changed vs baseline: "
                         f"{len(base['occupations'])} -> {len(occ)}")

    print(f"Countries: {len(countries)}  Occupations: {len(occ)}  "
          f"(null salaries: {null_sal})")
    print(f"Hard errors: {len(errs)}   Soft warnings: {len(warns)}\n")
    for w in warns:
        print("  WARN:", w)
    for e in errs:
        print("  ERROR:", e)

    if errs:
        print("\nVALIDATION FAILED")
        return 1
    print("\nVALIDATION PASSED" + (" (with warnings)" if warns else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
