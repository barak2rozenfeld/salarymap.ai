#!/usr/bin/env python3
"""
Score the GNI-based estimate vs the ILOSTAT-anchored engine against the
independent Eurostat SES benchmark (data/benchmark.json, ISCO major group x country).

Both predictors mirror lib/data.ts. Per occupation group the US anchor is the
median BLS usMedianUsd of the occupations mapped to that group.
Reports MdAPE, log-RMSE, scale-free log-RMSE (common level removed — benchmark
year 2018 vs ~2023 model level) and per-group Spearman rank correlation.

  py scripts/score_ilo.py           # live ILOSTAT ratios (latest year)
  py scripts/score_ilo.py 2018      # year-matched ratios (data/ilo_earnings_2018.json)
"""
import json
import math
import os
import statistics
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load(p):
    return json.load(open(os.path.join(ROOT, p), encoding="utf-8"))


def spearman(a, b):
    def rank(v):
        o = sorted(range(len(v)), key=lambda i: v[i])
        r = [0] * len(v)
        for k, i in enumerate(o):
            r[i] = k
        return r
    ra, rb = rank(a), rank(b)
    n = len(a)
    return 1 - 6 * sum((x - y) ** 2 for x, y in zip(ra, rb)) / (n * (n * n - 1))


def main():
    ds, ilo, bench = load("data/dataset.json"), load(f"data/ilo_earnings{'_' + sys.argv[1] if len(sys.argv) > 1 else ''}.json"), load("data/benchmark.json")
    ctry = {c["code"]: c for c in ds["countries"] if c.get("incomeFactor") and c.get("costOfLiving")}
    by_g = {}
    for o in ds["occupations"]:
        g = ilo["occupationGroup"].get(o["id"])
        if g and o.get("usMedianUsd"):
            by_g.setdefault(g, []).append(o["usMedianUsd"])
    base = {g: statistics.median(v) for g, v in by_g.items()}

    def old(c, g):
        k = ctry[c]
        return base[g] * k["incomeFactor"] * k["costOfLiving"] / 60

    def new(c, g):
        e = ilo["byCountry"].get(c)
        if not e:
            return None
        return base[g] * e["groups"].get(g, e["total"])

    def hybrid(c, g):
        """GNI country level × ILOSTAT within-country group tilt (group ratio / all-occupation ratio)."""
        e = ilo["byCountry"].get(c)
        return old(c, g) * (e["groups"].get(g, e["total"]) / e["total"])

    cells = []
    for b in bench["cells"]:
        c, g, a = b["country"], b["iscoMajor"].replace("OC", ""), b.get("medianUsd")
        if c in ctry and g in base and a and new(c, g):
            cells.append((c, g, a, old(c, g), new(c, g), hybrid(c, g)))
    print(f"{len(cells)} benchmark cells, {len({x[0] for x in cells})} countries (both models available)\n")

    for name, i in (("GNI model (live)", 3), ("ILOSTAT-anchored", 4), ("GNI × ILO tilt", 5)):
        le = [math.log(x[i] / x[2]) for x in cells]
        mu = statistics.mean(le)
        mdape = statistics.median(abs(math.exp(e) - 1) for e in le)
        rmse = math.sqrt(statistics.mean(e * e for e in le))
        sf = math.sqrt(statistics.mean((e - mu) ** 2 for e in le))
        rho = statistics.mean(
            spearman([x[2] for x in cells if x[1] == g], [x[i] for x in cells if x[1] == g])
            for g in sorted({x[1] for x in cells}))
        print(f"{name:18s} MdAPE {mdape:6.1%}  logRMSE {rmse:.3f}  scale-free logRMSE {sf:.3f}  "
              f"level bias {math.exp(mu) - 1:+.0%}  mean Spearman {rho:.3f}")

    print("\nCountry median error (pred/benchmark − 1), worst under the live model:")
    per = {}
    for c, g, a, o, n, _h in cells:
        per.setdefault(c, []).append((o / a, n / a))
    rows = sorted(per.items(), key=lambda kv: -abs(statistics.median(v[0] for v in kv[1]) - 1))
    for c, v in rows[:14]:
        print(f"  {c}  live {statistics.median(x[0] for x in v) - 1:+5.0%}   ilo {statistics.median(x[1] for x in v) - 1:+5.0%}")


if __name__ == "__main__":
    main()
