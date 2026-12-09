#!/usr/bin/env python3
"""Shared ETL helpers: verified HTTPS (certifi), retry, on-disk cache.

Used by the data builder, benchmark builder and validators. No third-party
deps beyond `certifi` (stdlib otherwise). Deterministic and offline-friendly:
once a URL is cached under data/.cache, rebuilds need no network.
"""
import hashlib
import json
import os
import ssl
import time
import urllib.request

try:
    import certifi
    _CTX = ssl.create_default_context(cafile=certifi.where())
except Exception:  # pragma: no cover - certifi should be present
    _CTX = ssl.create_default_context()

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE_DIR = os.path.join(ROOT, "data", ".cache")
UA = {"User-Agent": "Mozilla/5.0 SalaryCompareBot (+https://salarycompare.ai)"}


def _cache_path(url: str) -> str:
    h = hashlib.sha256(url.encode("utf-8")).hexdigest()[:24]
    return os.path.join(CACHE_DIR, h + ".bin")


def fetch(url: str, *, retries: int = 4, timeout: int = 90, use_cache: bool = True,
          max_age_days: float = 30.0) -> bytes:
    """GET bytes with retry + on-disk cache (cache is source-specific & reusable)."""
    cp = _cache_path(url)
    if use_cache and os.path.exists(cp):
        age_days = (time.time() - os.path.getmtime(cp)) / 86400.0
        if age_days <= max_age_days:
            with open(cp, "rb") as f:
                return f.read()
    last = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=timeout, context=_CTX) as r:
                data = r.read()
            if use_cache:
                os.makedirs(CACHE_DIR, exist_ok=True)
                tmp = cp + ".tmp"
                with open(tmp, "wb") as f:
                    f.write(data)
                os.replace(tmp, cp)  # atomic
            return data
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"fetch failed after {retries} tries: {url}\n  {last!r}")


def fetch_json(url: str, **kw) -> dict:
    return json.loads(fetch(url, **kw).decode("utf-8", "replace"))


def write_atomic(path: str, text: str) -> None:
    """Write a file atomically (tmp + os.replace) so readers never see a partial file."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(text)
    os.replace(tmp, path)
