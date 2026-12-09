#!/usr/bin/env python3
"""
Calibrate occupation-group salary elasticities against the official Eurostat
benchmark (data/benchmark.json, SES 2018, ISCO-08 major groups).

Model (US-anchored: every factor is 1 for the US, so US pay = BLS median):
  salary(occ, c) = usMedian(occ) * incomeFactor(c)^bI_g * (costOfLiving(c)/60)^bC_g
where g = ISCO major group of the occupation (SOC major -> ISCO crosswalk).
bI = bC = 1 for every group reproduces the current engine exactly.

Fit, per group g, on log earnings:
  log(bench[c,g] / usMedian_g) = a + bI_g*log(inc_c) + bC_g*log(cost_c/60)
`a` is ONE shared intercept that absorbs the benchmark/model reference-year gap
(2018 vs 2023) and is NOT used for prediction. Group slopes are ridge-shrunk
toward 1 (the current engine); the penalty is chosen by leave-one-country-out
cross-validation, and all reported accuracy is out-of-sample.

Deterministic, stdlib only, no network:  py scripts/calibrate_model.py
Writes data/occupation_model_calibrated.json.
"""
import json
import math
import os
import statistics

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAMBDAS = [0.0, 0.1, 0.3, 1.0, 3.0, 10.0, 30.0, 100.0]


def load(p):
    with open(os.path.join(ROOT, p), encoding="utf-8") as f:
        return json.load(f)


def spearman(a, b):
    n = len(a)
    if n < 3:
        return None

    def rank(xs):
        order = sorted(range(n), key=lambda i: xs[i])
        r = [0.0] * n
        for pos, i in enumerate(order):
            r[i] = pos + 1.0
        return r

    ra, rb = rank(a), rank(b)
    ma, mb = statistics.mean(ra), statistics.mean(rb)
    num = sum((ra[i] - ma) * (rb[i] - mb) for i in range(n))
    den = math.sqrt(sum((x - ma) ** 2 for x in ra) * sum((y - mb) ** 2 for y in rb))
    return num / den if den else None


def build_rows():
    ds = load("data/dataset.json")
    inc = {c["code"]: c["incomeFactor"] for c in ds["countries"] if c.get("incomeFactor")}
    cost = {c["code"]: c["costOfLiving"] for c in ds["countries"] if c.get("costOfLiving")}
    xw = load("data/crosswalk_soc_isco.json")["soc_major_to_isco"]
    by_group = {}
    for o in ds["occupations"]:
        g = xw.get(o["soc"].split("-")[0])
        if g and o.get("usMedianUsd"):
            by_group.setdefault(g, []).append(o["usMedianUsd"])
    base = {g: statistics.median(v) for g, v in by_group.items()}
    rows = []
    for cell in load("data/benchmark.json")["cells"]:
        c, g, a = cell["country"], cell["iscoMajor"], cell.get("medianUsd")
        if c in inc and c in cost and g in base and a and a > 0:
            rows.append({"c": c, "g": g, "y": math.log(a / base[g]),
                         "x1": math.log(inc[c]), "x2": math.log(cost[c] / 60.0)})
    return rows, base, inc, cost


def fit(rows, lam, iters=200):
    """Shared intercept + per-group (bI, bC) ridge toward (1, 1); block coordinate descent."""
    groups = sorted({r["g"] for r in rows})
    beta = {g: [1.0, 1.0] for g in groups}
    a = 0.0
    for _ in range(iters):
        a = statistics.mean(r["y"] - beta[r["g"]][0] * r["x1"] - beta[r["g"]][1] * r["x2"] for r in rows)
        for g in groups:
            rs = [r for r in rows if r["g"] == g]
            # minimise sum (y - a - b1 x1 - b2 x2)^2 + lam((b1-1)^2 + (b2-1)^2)
            s11 = sum(r["x1"] ** 2 for r in rs) + lam
            s22 = sum(r["x2"] ** 2 for r in rs) + lam
            s12 = sum(r["x1"] * r["x2"] for r in rs)
            t1 = sum(r["x1"] * (r["y"] - a) for r in rs) + lam
            t2 = sum(r["x2"] * (r["y"] - a) for r in rs) + lam
            det = s11 * s22 - s12 * s12
            if det > 1e-12:
                beta[g] = [(t1 * s22 - t2 * s12) / det, (s11 * t2 - s12 * t1) / det]
    return a, beta


def predict(r, a, beta):
    b = beta.get(r["g"], [1.0, 1.0])
    return a + b[0] * r["x1"] + b[1] * r["x2"]


def cv(rows, lam):
    """Leave-one-country-out out-of-sample log predictions."""
    out = []
    for c in sorted({r["c"] for r in rows}):
        train = [r for r in rows if r["c"] != c]
        a, beta = fit(train, lam) if lam is not None else (None, None)
        if lam is None:  # current engine: slopes fixed at 1, intercept from training only
            a = statistics.mean(r["y"] - r["x1"] - r["x2"] for r in train)
            beta = {}
        out += [(r, predict(r, a, beta)) for r in rows if r["c"] == c]
    return out


def metrics(preds):
    ape = [abs(math.exp(p - r["y"]) - 1) for r, p in preds]
    rmse = math.sqrt(statistics.mean((p - r["y"]) ** 2 for r, p in preds))
    rhos = []
    for g in sorted({r["g"] for r, _ in preds}):
        gp = [(p, r["y"]) for r, p in preds if r["g"] == g]
        rho = spearman([x for x, _ in gp], [y for _, y in gp])
        if rho is not None:
            rhos.append(rho)
    return {"logRMSE": round(rmse, 4), "MdAPE_pct": round(statistics.median(ape) * 100, 1),
            "meanSpearmanByGroup": round(statistics.mean(rhos), 3)}


def main():
    rows, base, inc, cost = build_rows()
    baseline = metrics(cv(rows, None))
    scores = {lam: metrics(cv(rows, lam)) for lam in LAMBDAS}
    best = min(LAMBDAS, key=lambda l: scores[l]["logRMSE"])
    a, beta = fit(rows, best)

    out = {
        "_meta": {
            "purpose": "Occupation-group salary elasticities calibrated on official Eurostat earnings (replaces hand-set Phase 3 tilts).",
            "model": "salary = usMedian * incomeFactor^incomeExp * (costOfLiving/60)^costExp, per ISCO-08 major group via the SOC->ISCO crosswalk; exponents 1/1 = current engine; US unchanged (= BLS median).",
            "benchmark": "Eurostat SES 2018 (earn_ses_annual) median gross annual earnings, full-time, ISCO-08 major groups; EUR->USD via World Bank PA.NUS.FCRF",
            "method": "Per-group least squares on log earnings with one shared intercept (absorbs 2018 vs 2023 reference-year gap; not used for prediction); slopes ridge-shrunk toward 1; penalty chosen by leave-one-country-out CV.",
            "assumption": "Elasticities estimated from European cross-country variation (34 countries) are applied worldwide; extrapolation outside Europe's income range is unvalidated.",
            "nCells": len(rows),
            "nCountries": len({r['c'] for r in rows}),
            "lambdaGrid": LAMBDAS,
            "lambdaChosen": best,
            "cvOutOfSample": {"currentEngine": baseline, "calibrated": scores[best],
                               "byLambda": {str(k): v for k, v in scores.items()}},
            "status": "candidate — branch only, not deployed; requires legal-compliance review + owner approval",
        },
        "default": {"incomeExp": 1.0, "costExp": 1.0},
        "byIscoMajor": {g: {"incomeExp": round(b[0], 3), "costExp": round(b[1], 3)} for g, b in sorted(beta.items())},
    }
    with open(os.path.join(ROOT, "data", "occupation_model_calibrated.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(f"cells={len(rows)} countries={out['_meta']['nCountries']} lambda={best}")
    print("CV current   :", baseline)
    print("CV calibrated:", scores[best])
    for g, b in sorted(beta.items()):
        print(f"  {g}: incomeExp={b[0]:.3f} costExp={b[1]:.3f}")
    print("Pay vs US by group (US = 1.00):")
    for c in ["CH", "NO", "LU", "IE", "DE", "IL", "PL", "IN"]:
        if c in inc:
            f = {g: inc[c] ** b[0] * (cost[c] / 60) ** b[1] for g, b in sorted(beta.items())}
            print(f"  {c}: current x{inc[c] * cost[c] / 60:.2f} | " + " ".join(f"{g} x{v:.2f}" for g, v in f.items()))


if __name__ == "__main__":
    main()
