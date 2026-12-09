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


# ── models (mirror lib/data.ts) ─────────────────────────────────────────────
# current:   pppUSD      = usMedian × incomeFactor          (mislabelled as nominal)
# improved:  nominalUSD  = usMedian × incomeFactor × cost/60 (Phase 1 canonical headline)
def predictors():
    ds = load("data/dataset.json")
    inc = {c["code"]: c["incomeFactor"] for c in ds["countries"] if c.get("incomeFactor") is not None}
    cost = {c["code"]: c["costOfLiving"] for c in ds["countries"] if c.get("costOfLiving") is not None}
    qol = {c["code"]: c["qualityOfLife"] for c in ds["countries"] if c.get("qualityOfLife") is not None}
    occs = [o for o in ds["occupations"] if o.get("usMedianUsd") is not None]

    def current(occ, code):
        return occ["usMedianUsd"] * inc[code]

    def improved(occ, code):
        return occ["usMedianUsd"] * inc[code] * (cost[code] / 60.0)

    # Phase 3: occupation-aware. US-normalised indicators (US = 1) tilted per field.
    model = load("data/occupation_model.json")
    qol_us = qol["US"]

    def phase3(occ, code):
        p = model["byCategory"].get(occ.get("category"), model["default"])
        inc_f = inc[code]
        col_f = cost[code] / 60.0
        qol_f = (qol[code] / qol_us) if code in qol else 1.0
        return occ["usMedianUsd"] * (
            inc_f ** (1.0 + p["dIncome"])
            * col_f ** (1.0 + p["dCost"])
            * qol_f ** p["dQol"]
        )

    return inc, cost, occs, current, improved, phase3


def score(predict, inc, occs, xwalk, bench):
    by_group = {}
    for o in occs:
        isco = xwalk.get(o["soc"].split("-")[0])
        if isco:
            by_group.setdefault(isco, []).append(o)

    rows = []
    for (country, isco), cell in bench.items():
        if country not in inc or isco not in by_group:
            continue
        pred = statistics.median([predict(o, country) for o in by_group[isco]])
        actual = cell["medianUsd"]
        if actual and actual > 0:
            rows.append((country, isco, pred, actual))

    ape = [abs(p - a) / a for _, _, p, a in rows]
    signed = [(p - a) / a for _, _, p, a in rows]
    mae = round(statistics.mean(abs(p - a) for _, _, p, a in rows))
    mdape = round(statistics.median(ape) * 100, 1)
    bias = round(statistics.mean(signed) * 100, 1)

    per_group = {}
    for country, isco, p, a in rows:
        per_group.setdefault(isco, {"c": [], "p": [], "a": []})
        per_group[isco]["c"].append(country)
        per_group[isco]["p"].append(p)
        per_group[isco]["a"].append(a)
    group_stats = {}
    for isco, g in sorted(per_group.items()):
        rho = spearman(g["p"], g["a"])
        gape = [abs(g["p"][i] - g["a"][i]) / g["a"][i] for i in range(len(g["a"]))]
        group_stats[isco] = {"n": len(g["a"]), "mdape": round(statistics.median(gape) * 100, 1),
                             "spearman": round(rho, 3) if rho is not None else None}

    # identical-ranking diagnostic on the unrounded representative value
    orderings = {}
    for isco, g in per_group.items():
        order = sorted(zip([predict_rep(by_group[isco], c, predict) for c in g["c"]], g["c"]),
                       reverse=True)
        orderings[isco] = tuple(c for _, c in order)
    uniq = len(set(orderings.values()))
    # the benchmark's OWN per-group orderings (the realistic target)
    actual_orderings = {}
    for isco, g in per_group.items():
        order = sorted(zip(g["a"], g["c"]), reverse=True)
        actual_orderings[isco] = tuple(c for _, c in order)
    uniq_actual = len(set(actual_orderings.values()))
    return {"n_cells": len(rows), "overall": {"MAE_usd": mae, "MdAPE_pct": mdape, "bias_pct": bias},
            "by_group": group_stats,
            "distinct_country_orderings_across_groups": uniq,
            "benchmark_distinct_country_orderings": uniq_actual}


def predict_rep(group_occs, code, predict):
    return statistics.median([predict(o, code) for o in group_occs])


def main():
    xwalk = load("data/crosswalk_soc_isco.json")["soc_major_to_isco"]
    bench = {(c["country"], c["iscoMajor"]): c for c in load("data/benchmark.json")["cells"]}
    inc, cost, occs, current, improved, phase3 = predictors()

    cur = score(current, inc, occs, xwalk, bench)
    imp = score(improved, inc, occs, xwalk, bench)
    p3 = score(phase3, inc, occs, xwalk, bench)

    result = {
        "benchmark": "Eurostat earn_ses_annual 2018, median gross annual (nominal USD)",
        "models": {
            "current_ppp": {"formula": "usMedian x incomeFactor (PPP, mislabelled nominal)", **cur},
            "improved_nominal": {"formula": "usMedian x incomeFactor x costOfLiving/60 (Phase 1 nominal)", **imp},
            "phase3_occupation_aware": {"formula": "usMedian x incomeFactor^(1+dI) x (cost/60)^(1+dC) x hdiFactor^dQ, per-field (data/occupation_model.json)", **p3},
        },
        "identical_ranking_diagnostic": {
            "phase1_distinct_country_orderings": imp["distinct_country_orderings_across_groups"],
            "phase3_distinct_country_orderings": p3["distinct_country_orderings_across_groups"],
            "note": "1 = every occupational group yields the SAME country ranking (structural flaw P1). Phase 3 aims to raise this toward the benchmark's own per-group orderings.",
        },
    }
    with open(os.path.join(ROOT, "data", "benchmark_results.json"), "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
