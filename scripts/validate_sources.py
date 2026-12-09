#!/usr/bin/env python3
"""Compliance gate: block production publication of unapproved data sources.

Reads data/source_registry.json and (if present) data/salaries.json meta.
Fails (exit 1) if any source marked usedInProduction is not approved, if a
source referenced by the published dataset is missing from the registry, or if
any approved-with-conditions source lacks attribution text.

Deterministic, no network, stdlib only. Safe to run in CI.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REGISTRY = ROOT / "data" / "source_registry.json"
DATASET = ROOT / "data" / "dataset.json"

APPROVED = {"approved", "approved-with-conditions"}


def load(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return None


def main() -> int:
    reg = load(REGISTRY)
    if reg is None:
        print(f"ERROR: missing {REGISTRY}")
        return 1

    errors: list[str] = []
    warnings: list[str] = []
    by_id = {s["id"]: s for s in reg.get("sources", [])}

    # 1. Every production source must be approved + attributed.
    for s in reg["sources"]:
        if s.get("usedInProduction"):
            if s.get("approvalStatus") not in APPROVED:
                errors.append(
                    f"source '{s['id']}' is usedInProduction but approvalStatus="
                    f"{s.get('approvalStatus')!r}"
                )
            if not (s.get("attributionText") or "").strip():
                errors.append(f"source '{s['id']}' usedInProduction without attributionText")
            if not s.get("licenseVerifiedByAgent"):
                warnings.append(
                    f"source '{s['id']}' license NOT independently verified "
                    "(needs owner/legal confirmation): " + (s.get("restrictions") or "")
                )

    # 2. Dataset meta must only reference registered, approved sources.
    data = load(DATASET)
    if isinstance(data, dict):
        meta = data.get("meta", {})
        refs = meta.get("sources") or meta.get("source") or []
        if isinstance(refs, dict):
            refs = list(refs.keys())
        if isinstance(refs, str):
            refs = [refs]
        for ref in refs:
            # dataset meta sources may be objects ({"id": ...}) or plain strings
            key = str(ref.get("id") if isinstance(ref, dict) else ref).lower()
            match = by_id.get(key) or next(
                (s for s in reg["sources"] if key in s["id"] or key in s["organization"].lower()),
                None,
            )
            if match is None:
                errors.append(f"dataset meta references unknown source {ref!r}")
            elif match.get("approvalStatus") not in APPROVED:
                errors.append(f"dataset uses non-approved source {ref!r}")
    else:
        warnings.append("data/salaries.json not found or not an object (skipping dataset check)")

    for w in warnings:
        print(f"WARN: {w}")
    for e in errors:
        print(f"FAIL: {e}")

    if errors:
        print(f"\nvalidate_sources: {len(errors)} error(s).")
        return 1
    print(f"validate_sources: OK ({len(by_id)} sources, {len(warnings)} warning(s)).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
