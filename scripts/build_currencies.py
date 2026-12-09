#!/usr/bin/env python3
"""
Build data/currencies.json — per-country display currency + an approximate
USD->currency rate, for the on-site currency selector. ADDITIVE: does not touch
dataset.json or any salary figure.

Rate source: World Bank official exchange rate PA.NUS.FCRF (LCU per US$,
period average) — CC BY 4.0 (already approved in data/source_registry.json).
Currency codes are ISO 4217 facts (embedded map). Symbols/names are produced at
runtime by Intl.NumberFormat, so none are stored here.

Deterministic + idempotent: run `py scripts/build_currencies.py`.
"""
import json
import os
import ssl
import statistics
import urllib.request

UA = {"User-Agent": "Mozilla/5.0 SalaryCompareBot (+https://salarycompare.ai)"}
CTX = ssl.create_default_context()
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "currencies.json")

# (iso2, iso3, ISO-4217). USD is used for officially-dollarised economies, and
# for Iran, whose World Bank "official" rate is a preferential rate far from
# what residents transact at. Bulgaria uses the euro since 2026-01-01.
COUNTRIES = [
    ("CH", "CHE", "CHF"), ("US", "USA", "USD"), ("DK", "DNK", "DKK"), ("AU", "AUS", "AUD"),
    ("DE", "DEU", "EUR"), ("NL", "NLD", "EUR"), ("CA", "CAN", "CAD"), ("GB", "GBR", "GBP"),
    ("SE", "SWE", "SEK"), ("FI", "FIN", "EUR"), ("IE", "IRL", "EUR"), ("SG", "SGP", "SGD"),
    ("IL", "ISR", "ILS"), ("JP", "JPN", "JPY"), ("ES", "ESP", "EUR"), ("PT", "PRT", "EUR"),
    ("FR", "FRA", "EUR"), ("IT", "ITA", "EUR"), ("NO", "NOR", "NOK"), ("AT", "AUT", "EUR"),
    ("BE", "BEL", "EUR"), ("LU", "LUX", "EUR"), ("NZ", "NZL", "NZD"), ("KR", "KOR", "KRW"),
    ("PL", "POL", "PLN"), ("CZ", "CZE", "CZK"), ("GR", "GRC", "EUR"), ("AE", "ARE", "AED"),
    ("SA", "SAU", "SAR"), ("IN", "IND", "INR"), ("CN", "CHN", "CNY"), ("BR", "BRA", "BRL"),
    ("MX", "MEX", "MXN"), ("ZA", "ZAF", "ZAR"), ("TR", "TUR", "TRY"), ("AR", "ARG", "ARS"),
    ("ID", "IDN", "IDR"), ("TH", "THA", "THB"), ("VN", "VNM", "VND"), ("PH", "PHL", "PHP"),
    ("IS", "ISL", "ISK"), ("EE", "EST", "EUR"), ("LT", "LTU", "EUR"), ("LV", "LVA", "EUR"),
    ("SI", "SVN", "EUR"), ("SK", "SVK", "EUR"), ("HU", "HUN", "HUF"), ("RO", "ROU", "RON"),
    ("BG", "BGR", "EUR"), ("HR", "HRV", "EUR"), ("HK", "HKG", "HKD"), ("QA", "QAT", "QAR"),
    ("KW", "KWT", "KWD"), ("MY", "MYS", "MYR"), ("CL", "CHL", "CLP"), ("CO", "COL", "COP"),
    ("PE", "PER", "PEN"), ("EG", "EGY", "EGP"), ("MA", "MAR", "MAD"), ("KE", "KEN", "KES"),
    ("NG", "NGA", "NGN"), ("PK", "PAK", "PKR"), ("BD", "BGD", "BDT"), ("UA", "UKR", "UAH"),
    ("CY", "CYP", "EUR"), ("MT", "MLT", "EUR"), ("RS", "SRB", "RSD"), ("CR", "CRI", "CRC"),
    ("UY", "URY", "UYU"), ("PA", "PAN", "USD"), ("DO", "DOM", "DOP"), ("BH", "BHR", "BHD"),
    ("OM", "OMN", "OMR"), ("JO", "JOR", "JOD"), ("KZ", "KAZ", "KZT"), ("LK", "LKA", "LKR"),
    ("GH", "GHA", "GHS"), ("TN", "TUN", "TND"), ("ET", "ETH", "ETB"), ("TZ", "TZA", "TZS"),
    ("AL", "ALB", "ALL"), ("MK", "MKD", "MKD"), ("BA", "BIH", "BAM"), ("ME", "MNE", "EUR"),
    ("GE", "GEO", "GEL"), ("AM", "ARM", "AMD"), ("AZ", "AZE", "AZN"), ("MD", "MDA", "MDL"),
    ("EC", "ECU", "USD"), ("GT", "GTM", "GTQ"), ("PY", "PRY", "PYG"), ("BO", "BOL", "BOB"),
    ("JM", "JAM", "JMD"), ("TT", "TTO", "TTD"), ("MN", "MNG", "MNT"), ("NP", "NPL", "NPR"),
    ("KH", "KHM", "KHR"), ("UZ", "UZB", "UZS"), ("BN", "BRN", "BND"), ("IQ", "IRQ", "IQD"),
    ("SN", "SEN", "XOF"), ("UG", "UGA", "UGX"), ("ZM", "ZMB", "ZMW"), ("DZ", "DZA", "DZD"),
    ("BW", "BWA", "BWP"), ("NA", "NAM", "NAD"), ("FJ", "FJI", "FJD"), ("RU", "RUS", "RUB"),
    ("BY", "BLR", "BYN"), ("SV", "SLV", "USD"), ("HN", "HND", "HNL"), ("NI", "NIC", "NIO"),
    ("IR", "IRN", "USD"), ("LB", "LBN", "LBP"), ("LA", "LAO", "LAK"), ("BT", "BTN", "BTN"),
    ("MV", "MDV", "MVR"), ("KG", "KGZ", "KGS"), ("TJ", "TJK", "TJS"), ("RW", "RWA", "RWF"),
    ("CI", "CIV", "XOF"), ("CM", "CMR", "XAF"), ("MU", "MUS", "MUR"), ("MZ", "MOZ", "MZN"),
    ("AO", "AGO", "AOA"), ("MG", "MDG", "MGA"), ("GA", "GAB", "XAF"), ("ZW", "ZWE", "USD"),
    ("BJ", "BEN", "XOF"), ("MW", "MWI", "MWK"), ("PG", "PNG", "PGK"),
]


# Countries whose World Bank series is still in a pre-euro currency (BGN): they
# take the shared EUR rate but must not feed into it.
LEGACY_RATE = {"BG"}


def get_json(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60, context=CTX) as r:
        return json.loads(r.read().decode("utf-8"))


def wb_fx():
    """{iso3: (LCU-per-USD, year)} latest non-null 2015-2024 (PA.NUS.FCRF)."""
    iso3 = ";".join(c[1] for c in COUNTRIES)
    url = (
        f"https://api.worldbank.org/v2/country/{iso3}/indicator/PA.NUS.FCRF"
        f"?format=json&per_page=5000&date=2015:2024"
    )
    data = get_json(url)
    rows = data[1] if isinstance(data, list) and len(data) > 1 and data[1] else []
    best = {}
    for row in rows:
        v = row.get("value")
        if v is None:
            continue
        code = row["countryiso3code"]
        year = int(row["date"])
        if code not in best or year > best[code][1]:
            best[code] = (float(v), year)
    return best


def main():
    print("Fetching World Bank official exchange rates (PA.NUS.FCRF)…")
    fx = wb_fx()

    by_country = {}
    candidates = {}
    years = []
    for iso2, iso3, ccy in COUNTRIES:
        by_country[iso2] = ccy
        if ccy == "USD" or iso2 in LEGACY_RATE:
            continue
        rec = fx.get(iso3)
        if rec:
            candidates.setdefault(ccy, []).append(rec[0])
            years.append(rec[1])

    rates = {"USD": 1.0}
    for ccy, vals in candidates.items():
        # median across member countries (robust for shared currencies like EUR/XOF)
        rates[ccy] = round(statistics.median(vals), 6)

    # Drop any country whose currency rate could not be resolved → fall back to USD.
    resolved = {}
    for iso2, ccy in by_country.items():
        resolved[iso2] = ccy if ccy in rates else "USD"

    out = {
        "_meta": {
            "purpose": "On-site currency selector. Approximate USD->currency conversion for display only; underlying estimates are USD.",
            "rateSource": "World Bank PA.NUS.FCRF (official exchange rate, LCU per US$, period average), CC BY 4.0",
            "rateYears": f"{min(years)}–{max(years)}" if years else "n/a",
            "note": "Rates are indicative period averages, NOT live FX. Figures remain modelled estimates. Symbols/number formats come from Intl at runtime.",
        },
        "byCountry": dict(sorted(resolved.items())),
        "rates": dict(sorted(rates.items())),
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print(f"Wrote {OUT}: {len(resolved)} countries, {len(rates)} currencies ({out['_meta']['rateYears']}).")


if __name__ == "__main__":
    main()
