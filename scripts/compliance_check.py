#!/usr/bin/env python3
"""Automated compliance gate (deterministic, stdlib, no network).

Fails (exit 1) on any of:
  1. Outdated public-facing brand token "SalaryMap" in user-visible source
     (app/, components/, messages/). Lowercase technical identifiers such as the
     localStorage key "salarymap.consent" are intentionally NOT matched.
  2. A required legal page route is missing.
  3. A hard-coded analytics/ad/tracking script in app source (must be
     consent-gated at runtime, never inlined ungated).
  4. A committed secret pattern (API tokens etc.) in tracked source.

Intended for CI. Run from the repo root.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

BRAND_DIRS = ["app", "components", "messages"]
REQUIRED_LEGAL = ["about", "contact", "privacy", "cookies", "terms"]
SCAN_EXT = {".ts", ".tsx", ".js", ".jsx", ".mjs", ".json", ".md", ".css", ".html", ".yml", ".yaml", ".py"}

# Exact-case brand token; lowercase "salarymap" identifiers are allowed.
BRAND_RE = re.compile(r"SalaryMap")
TRACKER_RE = re.compile(r"googletagmanager\.com|adsbygoogle|pagead2|doubleclick\.net|gtag\(\s*['\"]js['\"]")
SECRET_RE = re.compile(r"ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{50,}|AKIA[0-9A-Z]{16}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|sk-[A-Za-z0-9]{32,}")

SKIP_DIRS = {".git", "node_modules", ".next", "data", "dist", "build", ".vercel"}


def iter_files(base: Path):
    for p in base.rglob("*"):
        if any(part in SKIP_DIRS for part in p.parts):
            continue
        if p.is_file() and p.suffix in SCAN_EXT:
            yield p


def main() -> int:
    errors: list[str] = []

    # 1. brand token in user-visible source
    for d in BRAND_DIRS:
        base = ROOT / d
        if not base.exists():
            continue
        for p in iter_files(base):
            try:
                text = p.read_text(encoding="utf-8")
            except UnicodeDecodeError:
                continue
            for i, line in enumerate(text.splitlines(), 1):
                if BRAND_RE.search(line):
                    errors.append(f"[brand] outdated 'SalaryMap' in {p.relative_to(ROOT)}:{i}")

    # 2. required legal routes
    for name in REQUIRED_LEGAL:
        if not (ROOT / "app" / name / "page.tsx").exists():
            errors.append(f"[legal] missing required page app/{name}/page.tsx")

    # 3. ungated trackers hard-coded in app source.
    #    Exempt: components/AdSense.tsx — the sanctioned loader that is gated on
    #    NEXT_PUBLIC_ADSENSE_ENABLED and renders nothing (no tracker loads) unless
    #    the owner explicitly enables ads with a configured Google-certified CMP.
    SANCTIONED = {"AdSense.tsx"}
    for d in ("app", "components"):
        base = ROOT / d
        if not base.exists():
            continue
        for p in iter_files(base):
            if p.name in SANCTIONED:
                continue
            try:
                text = p.read_text(encoding="utf-8")
            except UnicodeDecodeError:
                continue
            if TRACKER_RE.search(text):
                errors.append(f"[tracking] hard-coded tracker script in {p.relative_to(ROOT)} (must be consent-gated)")

    # 4. committed secrets (scan whole tree except SKIP_DIRS)
    for p in iter_files(ROOT):
        try:
            text = p.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        if SECRET_RE.search(text):
            errors.append(f"[secret] possible committed secret in {p.relative_to(ROOT)} — ROTATE and remove")

    for e in errors:
        print(f"FAIL: {e}")
    if errors:
        print(f"\ncompliance_check: {len(errors)} issue(s).")
        return 1
    print("compliance_check: OK.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
