#!/usr/bin/env python3
"""
Score a salary model against the independent Eurostat benchmark (data/benchmark.json).

Metrics: MAE, MdAPE (median abs % error), systematic bias (mean signed % error),
Spearman rank correlation of the cross-country ordering per occupational group,
plus per-group breakdown and an identical-ranking diagnostic.

Usage:
  py scripts/score_model.py            # scores the CURRENT engine (baseline)
Writes data/benchmark_results.json and prints a summary. No network needed.
"""
import json
import os
import statistics

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return json.load(f)


def spearman(a, b):
    """Spearman rho for paired lists (no scipy)."""
    n = len(a)
    if n < 3:
        return None

    def rank(xs):
        order = sorted(range(n), key=lambda i: xs[i])
        r = [0.0] * n
        i = 0
        while i < n:
            j = i
            while j + 1 < n and xs[order[j + 1]] == xs[order[i]]:
                j += 1
            avg = (i + j) / 2.0 + 1
            for k in range(i, j + 1):
                r[order[k]] = avg
            i = j + 1
        return r

    ra, rb = rank(a), rank(b)
    ma, mb = statistics.mean(ra), statistics.mean(rb)
    num = sum((ra[i] - ma) * (rb[i] - mb) for i in range(n))
    da = sum((ra[i] - ma) ** 2 for i in range(n)) ** 0.5
    db = sum((rb[i] - mb) ** 2 for i in range(n)) ** 0.5
    return num / (da * db) if da and db else None


# ── current engine (mirrors lib/data.ts salaryFor) ──────────────────────────
def current_model():
    ds = load("data/dataset.json")
    inc = {c["code"]: c["incomeFactor"] for c in ds["countries"] if c.get("incomeFactor") is not None}
    occs = [o for o in ds["occupations"] if o.get("usMedianUsd") is not None]

    def predict(occ, code):
        return round(occ["usMedianUsd"] * inc[code] / 1000) * 1000

    return inc, occs, predict


def main():
    xwalk = load("data/crosswalk_soc_isco.json")["soc_major_to_isco"]
    bench = {(c["country"], c["iscoMajor"]): c for c in load("data/benchmark.json")["cells"]}
    inc, occs, predict = current_model()

    # occupations grouped by ISCO major (via SOC major)
    by_group = {}
    for o in occs:
        soc_major = o["soc"].split("-")[0]
        isco = xwalk.get(soc_major)
        if isco:
            by_group.setdefault(isco, []).append(o)

    rows = []  # (country, group, pred, actual)
    for (country, isco), cell in bench.items():
        if country not in inc or isco not in by_group:
            continue
        preds = [predict(o, country) for o in by_group[isco]]
        pred = statistics.median(preds)  # representative group salary
        actual = cell["medianUsd"]
        if actual and actual > 0:
            rows.append((country, isco, pred, actual))

    abs_err = [abs(p - a) for _, _, p, a in rows]
    ape = [abs(p - a) / a for _, _, p, a in rows]
    signed = [(p - a) / a for _, _, p, a in rows]
    mae = round(statistics.mean(abs_err))
    mdape = round(statistics.median(ape) * 100, 1)
    bias = round(statistics.mean(signed) * 100, 1)

    # Spearman of country ranking per group
    per_group = {}
    for country, isco, p, a in rows:
        per_group.setdefault(isco, {"c": [], "p": [], "a": []})
        per_group[isco]["c"].append(country)
        per_group[isco]["p"].append(p)
        per_group[isco]["a"].append(a)
    group_stats = {}
    rhos = []
    for isco, g in sorted(per_group.items()):
        rho = spearman(g["p"], g["a"])
        gape = [abs(g["p"][i] - g["a"][i]) / g["a"][i] for i in range(len(g["a"]))]
        group_stats[isco] = {"n": len(g["a"]), "mdape": round(statistics.median(gape) * 100, 1),
                             "spearman": round(rho, 3) if rho is not None else None}
        if rho is not None:
            rhos.append(rho)

    # identical-ranking diagnostic: are model country orderings identical across groups?
    # Rank on the UNROUNDED representative value (displayed values are rounded to $1000,
    # which adds cosmetic reshuffles); this reflects the true model mechanism.
    raw_group = {}
    for o in occs:
        soc_major = o["soc"].split("-")[0]
        isco = xwalk.get(soc_major)
        if isco:
            raw_group.setdefault(isco, []).append(o["usMedianUsd"])
    orderings = {}
    for isco, g in per_group.items():
        base = statistics.median(raw_group[isco])
        raw = [(base * inc[c], c) for c in g["c"]]
        orderings[isco] = tuple(c for _, c in sorted(raw, reverse=True))
    uniq = len(set(orderings.values()))

    result = {
        "model": "current (US median x GNI-PPP income factor)",
        "benchmark": "Eurostat earn_ses_annual 2018, median gross annual (nominal USD)",
        "n_cells": len(rows),
        "overall": {"MAE_usd": mae, "MdAPE_pct": mdape, "bias_pct": bias},
        "by_group": group_stats,
        "identical_ranking_diagnostic": {
            "distinct_country_orderings_across_9_groups": uniq,
            "note": "1 = every occupational group yields the SAME country ranking (structural flaw P1).",
        },
    }
    with open(os.path.join(ROOT, "data", "benchmark_results.json"), "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
