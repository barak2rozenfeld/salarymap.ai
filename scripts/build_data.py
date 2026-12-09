#!/usr/bin/env python3
"""
SalaryCompare.ai — real data builder (deterministic, idempotent).

Pulls ONLY real, commercially/AdSense-compatible public sources and writes
data/dataset.json with full provenance meta. No fabricated numbers; where a
source has no value the field is left null.

Sources
  - World Bank (CC BY 4.0): GNI per capita PPP, PPP factor, exchange rate.
  - UNDP Human Development Report (CC BY 3.0 IGO): HDI → quality of life.
  - US BLS OEWS (public domain): US median annual wage per occupation.

Methodology (clearly an ESTIMATE, not a measured per-country-per-occupation wage):
  salary(occupation, country) = US_median(occupation)  ×  income_factor(country)
  income_factor(country)      = GNI_pc_PPP(country) / GNI_pc_PPP(US)
  cost_of_living(country)     = relative price level (PPP ÷ exchange rate), US baseline = 60
  quality_of_life(country)    = HDI × 100
"""
import io
import json
import os
import ssl
import urllib.request
import zipfile
from datetime import datetime, timezone

UA = {"User-Agent": "Mozilla/5.0 SalaryCompareBot (+https://salarycompare.ai)"}
CTX = ssl.create_default_context()
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "dataset.json")

# ── our 16 countries: iso2, iso3, display name ───────────────────────────────
COUNTRIES = [
    ("CH", "CHE", "Switzerland"),
    ("US", "USA", "United States"),
    ("DK", "DNK", "Denmark"),
    ("AU", "AUS", "Australia"),
    ("DE", "DEU", "Germany"),
    ("NL", "NLD", "Netherlands"),
    ("CA", "CAN", "Canada"),
    ("GB", "GBR", "United Kingdom"),
    ("SE", "SWE", "Sweden"),
    ("FI", "FIN", "Finland"),
    ("IE", "IRL", "Ireland"),
    ("SG", "SGP", "Singapore"),
    ("IL", "ISR", "Israel"),
    ("JP", "JPN", "Japan"),
    ("ES", "ESP", "Spain"),
    ("PT", "PRT", "Portugal"),
    ("FR", "FRA", "France"),
    ("IT", "ITA", "Italy"),
    ("NO", "NOR", "Norway"),
    ("AT", "AUT", "Austria"),
    ("BE", "BEL", "Belgium"),
    ("LU", "LUX", "Luxembourg"),
    ("NZ", "NZL", "New Zealand"),
    ("KR", "KOR", "South Korea"),
    ("PL", "POL", "Poland"),
    ("CZ", "CZE", "Czechia"),
    ("GR", "GRC", "Greece"),
    ("AE", "ARE", "United Arab Emirates"),
    ("SA", "SAU", "Saudi Arabia"),
    ("IN", "IND", "India"),
    ("CN", "CHN", "China"),
    ("BR", "BRA", "Brazil"),
    ("MX", "MEX", "Mexico"),
    ("ZA", "ZAF", "South Africa"),
    ("TR", "TUR", "Türkiye"),
    ("AR", "ARG", "Argentina"),
    ("ID", "IDN", "Indonesia"),
    ("TH", "THA", "Thailand"),
    ("VN", "VNM", "Vietnam"),
    ("PH", "PHL", "Philippines"),
    ("IS", "ISL", "Iceland"),
    ("EE", "EST", "Estonia"),
    ("LT", "LTU", "Lithuania"),
    ("LV", "LVA", "Latvia"),
    ("SI", "SVN", "Slovenia"),
    ("SK", "SVK", "Slovakia"),
    ("HU", "HUN", "Hungary"),
    ("RO", "ROU", "Romania"),
    ("BG", "BGR", "Bulgaria"),
    ("HR", "HRV", "Croatia"),
    ("HK", "HKG", "Hong Kong SAR"),
    ("QA", "QAT", "Qatar"),
    ("KW", "KWT", "Kuwait"),
    ("MY", "MYS", "Malaysia"),
    ("CL", "CHL", "Chile"),
    ("CO", "COL", "Colombia"),
    ("PE", "PER", "Peru"),
    ("EG", "EGY", "Egypt"),
    ("MA", "MAR", "Morocco"),
    ("KE", "KEN", "Kenya"),
    ("NG", "NGA", "Nigeria"),
    ("PK", "PAK", "Pakistan"),
    ("BD", "BGD", "Bangladesh"),
    ("UA", "UKR", "Ukraine"),
    ("CY", "CYP", "Cyprus"),
    ("MT", "MLT", "Malta"),
    ("RS", "SRB", "Serbia"),
    ("CR", "CRI", "Costa Rica"),
    ("UY", "URY", "Uruguay"),
    ("PA", "PAN", "Panama"),
    ("DO", "DOM", "Dominican Republic"),
    ("BH", "BHR", "Bahrain"),
    ("OM", "OMN", "Oman"),
    ("JO", "JOR", "Jordan"),
    ("KZ", "KAZ", "Kazakhstan"),
    ("LK", "LKA", "Sri Lanka"),
    ("GH", "GHA", "Ghana"),
    ("TN", "TUN", "Tunisia"),
    ("ET", "ETH", "Ethiopia"),
    ("TZ", "TZA", "Tanzania"),
    ("AL", "ALB", "Albania"),
    ("MK", "MKD", "North Macedonia"),
    ("BA", "BIH", "Bosnia and Herzegovina"),
    ("ME", "MNE", "Montenegro"),
    ("GE", "GEO", "Georgia"),
    ("AM", "ARM", "Armenia"),
    ("AZ", "AZE", "Azerbaijan"),
    ("MD", "MDA", "Moldova"),
    ("EC", "ECU", "Ecuador"),
    ("GT", "GTM", "Guatemala"),
    ("PY", "PRY", "Paraguay"),
    ("BO", "BOL", "Bolivia"),
    ("JM", "JAM", "Jamaica"),
    ("TT", "TTO", "Trinidad and Tobago"),
    ("MN", "MNG", "Mongolia"),
    ("NP", "NPL", "Nepal"),
    ("KH", "KHM", "Cambodia"),
    ("UZ", "UZB", "Uzbekistan"),
    ("BN", "BRN", "Brunei"),
    ("IQ", "IRQ", "Iraq"),
    ("SN", "SEN", "Senegal"),
    ("UG", "UGA", "Uganda"),
    ("ZM", "ZMB", "Zambia"),
    ("DZ", "DZA", "Algeria"),
    ("BW", "BWA", "Botswana"),
    ("NA", "NAM", "Namibia"),
    ("FJ", "FJI", "Fiji"),
    # ── Batch 5: +24 countries (filtered to those with full real data) ──
    ("RU", "RUS", "Russia"),
    ("BY", "BLR", "Belarus"),
    ("SV", "SLV", "El Salvador"),
    ("HN", "HND", "Honduras"),
    ("NI", "NIC", "Nicaragua"),
    ("IR", "IRN", "Iran"),
    ("LB", "LBN", "Lebanon"),
    ("LA", "LAO", "Laos"),
    ("BT", "BTN", "Bhutan"),
    ("MV", "MDV", "Maldives"),
    ("KG", "KGZ", "Kyrgyzstan"),
    ("TJ", "TJK", "Tajikistan"),
    ("RW", "RWA", "Rwanda"),
    ("CI", "CIV", "Côte d'Ivoire"),
    ("CM", "CMR", "Cameroon"),
    ("MU", "MUS", "Mauritius"),
    ("MZ", "MOZ", "Mozambique"),
    ("AO", "AGO", "Angola"),
    ("MG", "MDG", "Madagascar"),
    ("GA", "GAB", "Gabon"),
    ("ZW", "ZWE", "Zimbabwe"),
    ("BJ", "BEN", "Benin"),
    ("MW", "MWI", "Malawi"),
    ("PG", "PNG", "Papua New Guinea"),
]

# ── 50 occupations: id, label, category, US SOC detailed code (2018 SOC) ──────
OCCUPATIONS = [
    ("software-engineer", "Software Engineer", "Technology", "15-1252"),
    ("data-scientist", "Data Scientist", "Technology", "15-2051"),
    # AI roles — BLS has no dedicated AI code; 15-1221 "Computer & Information
    # Research Scientists" is the bucket whose definition explicitly covers
    # artificial intelligence & machine learning. ML engineers are reported
    # under Software Developers (15-1252).
    ("ai-engineer", "AI Engineer", "Technology", "15-1221"),
    ("machine-learning-engineer", "Machine Learning Engineer", "Technology", "15-1252"),
    ("data-engineer", "Data Engineer", "Technology", "15-1243"),
    ("web-developer", "Web Developer", "Technology", "15-1254"),
    ("devops-engineer", "DevOps Engineer", "Technology", "15-1244"),
    ("cybersecurity-analyst", "Cybersecurity Analyst", "Technology", "15-1212"),
    ("ux-designer", "UX Designer", "Technology", "15-1255"),
    ("qa-engineer", "QA Engineer", "Technology", "15-1253"),
    ("it-support", "IT Support Specialist", "Technology", "15-1232"),
    ("doctor", "Doctor", "Healthcare", "29-1215"),
    ("surgeon", "Surgeon", "Healthcare", "29-1248"),
    ("nurse", "Nurse", "Healthcare", "29-1141"),
    ("dentist", "Dentist", "Healthcare", "29-1021"),
    ("pharmacist", "Pharmacist", "Healthcare", "29-1051"),
    ("veterinarian", "Veterinarian", "Healthcare", "29-1131"),
    ("physiotherapist", "Physiotherapist", "Healthcare", "29-1123"),
    ("psychologist", "Psychologist", "Healthcare", "19-3033"),
    ("mechanical-engineer", "Mechanical Engineer", "Engineering", "17-2141"),
    ("civil-engineer", "Civil Engineer", "Engineering", "17-2051"),
    ("electrical-engineer", "Electrical Engineer", "Engineering", "17-2071"),
    ("architect", "Architect", "Engineering", "17-1011"),
    ("aerospace-engineer", "Aerospace Engineer", "Engineering", "17-2011"),
    ("chemical-engineer", "Chemical Engineer", "Engineering", "17-2041"),
    ("product-manager", "Product Manager", "Business", "11-3021"),
    ("marketing-manager", "Marketing Manager", "Business", "11-2021"),
    ("sales-manager", "Sales Manager", "Business", "11-2022"),
    ("hr-manager", "HR Manager", "Business", "11-3121"),
    ("business-analyst", "Business Analyst", "Business", "13-1111"),
    ("management-consultant", "Management Consultant", "Business", "13-1111"),
    ("accountant", "Accountant", "Finance", "13-2011"),
    ("financial-analyst", "Financial Analyst", "Finance", "13-2051"),
    ("investment-banker", "Investment Banker", "Finance", "13-2052"),
    ("actuary", "Actuary", "Finance", "15-2011"),
    ("economist", "Economist", "Finance", "19-3011"),
    ("research-scientist", "Research Scientist", "Science", "19-1042"),
    ("biologist", "Biologist", "Science", "19-1029"),
    ("chemist", "Chemist", "Science", "19-2031"),
    ("lawyer", "Lawyer", "Legal", "23-1011"),
    ("paralegal", "Paralegal", "Legal", "23-2011"),
    ("teacher", "Teacher", "Education", "25-2031"),
    ("professor", "University Professor", "Education", "25-1199"),
    ("graphic-designer", "Graphic Designer", "Creative", "27-1024"),
    ("photographer", "Photographer", "Creative", "27-4021"),
    ("journalist", "Journalist", "Creative", "27-3023"),
    ("electrician", "Electrician", "Trades", "47-2111"),
    ("plumber", "Plumber", "Trades", "47-2152"),
    ("carpenter", "Carpenter", "Trades", "47-2031"),
    ("welder", "Welder", "Trades", "51-4121"),
    ("pilot", "Airline Pilot", "Transport", "53-2011"),
    ("truck-driver", "Truck Driver", "Transport", "53-3032"),
    ("flight-attendant", "Flight Attendant", "Transport", "53-2031"),
    ("chef", "Chef", "Hospitality", "35-1011"),
    ("hotel-manager", "Hotel Manager", "Hospitality", "11-9081"),
    ("police-officer", "Police Officer", "Public Service", "33-3051"),
    ("firefighter", "Firefighter", "Public Service", "33-2011"),
    ("social-worker", "Social Worker", "Public Service", "21-1029"),
    # ── Technology (more) ──
    ("database-administrator", "Database Administrator", "Technology", "15-1242"),
    ("network-engineer", "Network Engineer", "Technology", "15-1241"),
    ("systems-analyst", "Systems Analyst", "Technology", "15-1211"),
    # ── Healthcare (more) ──
    ("anesthesiologist", "Anesthesiologist", "Healthcare", "29-1211"),
    ("psychiatrist", "Psychiatrist", "Healthcare", "29-1223"),
    ("pediatrician", "Pediatrician", "Healthcare", "29-1221"),
    ("nurse-practitioner", "Nurse Practitioner", "Healthcare", "29-1171"),
    ("optometrist", "Optometrist", "Healthcare", "29-1041"),
    ("dental-hygienist", "Dental Hygienist", "Healthcare", "29-1292"),
    ("paramedic", "Paramedic", "Healthcare", "29-2043"),
    ("occupational-therapist", "Occupational Therapist", "Healthcare", "29-1122"),
    # ── Science (more) ──
    ("physicist", "Physicist", "Science", "19-2012"),
    ("statistician", "Statistician", "Science", "15-2041"),
    ("environmental-scientist", "Environmental Scientist", "Science", "19-2041"),
    # ── Management ──
    ("ceo", "Chief Executive (CEO)", "Management", "11-1011"),
    ("operations-manager", "Operations Manager", "Management", "11-1021"),
    ("project-manager", "Project Manager", "Management", "13-1082"),
    ("financial-manager", "Financial Manager", "Management", "11-3031"),
    ("construction-manager", "Construction Manager", "Management", "11-9021"),
    # ── Finance (more) ──
    ("loan-officer", "Loan Officer", "Finance", "13-2072"),
    # ── Creative (more) ──
    ("interior-designer", "Interior Designer", "Creative", "27-1025"),
    ("translator", "Translator & Interpreter", "Creative", "27-3091"),
    # ── Education (more) ──
    ("librarian", "Librarian", "Education", "25-4022"),
    # ── Services ──
    ("real-estate-agent", "Real Estate Agent", "Services", "41-9022"),
    ("fitness-trainer", "Fitness Trainer", "Services", "39-9031"),
    ("hairdresser", "Hairdresser", "Services", "39-5012"),
    ("massage-therapist", "Massage Therapist", "Services", "31-9011"),
    ("barber", "Barber", "Services", "39-5011"),
    ("security-guard", "Security Guard", "Services", "33-9032"),
    # ── Technology (batch 3) ──
    ("computer-programmer", "Computer Programmer", "Technology", "15-1251"),
    # ── Healthcare (batch 3) ──
    ("radiologic-technologist", "Radiologic Technologist", "Healthcare", "29-2034"),
    ("respiratory-therapist", "Respiratory Therapist", "Healthcare", "29-1126"),
    ("chiropractor", "Chiropractor", "Healthcare", "29-1011"),
    ("podiatrist", "Podiatrist", "Healthcare", "29-1081"),
    ("medical-assistant", "Medical Assistant", "Healthcare", "31-9092"),
    # ── Engineering (batch 3) ──
    ("biomedical-engineer", "Biomedical Engineer", "Engineering", "17-2031"),
    ("industrial-engineer", "Industrial Engineer", "Engineering", "17-2112"),
    ("petroleum-engineer", "Petroleum Engineer", "Engineering", "17-2171"),
    # ── Science (batch 3) ──
    ("microbiologist", "Microbiologist", "Science", "19-1022"),
    ("astronomer", "Astronomer", "Science", "19-2011"),
    # ── Legal (batch 3) ──
    ("judge", "Judge", "Legal", "23-1023"),
    # ── Education (batch 3) ──
    ("kindergarten-teacher", "Kindergarten Teacher", "Education", "25-2012"),
    # ── Business (batch 3) ──
    ("hr-specialist", "HR Specialist", "Business", "13-1071"),
    ("market-research-analyst", "Market Research Analyst", "Business", "13-1161"),
    # ── Creative (batch 3) ──
    ("writer", "Writer & Author", "Creative", "27-3043"),
    # ── Trades (batch 3) ──
    ("automotive-mechanic", "Automotive Mechanic", "Trades", "49-3023"),
    ("hvac-technician", "HVAC Technician", "Trades", "49-9021"),
    ("carpenter-2", "Cabinetmaker", "Trades", "51-7011"),
    ("heavy-equipment-operator", "Heavy Equipment Operator", "Trades", "47-2073"),
    ("mason", "Mason & Bricklayer", "Trades", "47-2021"),
    # ── Batch 4: more professions ──
    ("computer-hardware-engineer", "Computer Hardware Engineer", "Technology", "17-2061"),
    ("optician", "Optician", "Healthcare", "29-2081"),
    ("dietitian", "Dietitian", "Healthcare", "29-1031"),
    ("speech-language-pathologist", "Speech-Language Pathologist", "Healthcare", "29-1127"),
    ("surgical-technologist", "Surgical Technologist", "Healthcare", "29-2055"),
    ("home-health-aide", "Home Health Aide", "Healthcare", "31-1121"),
    ("environmental-engineer", "Environmental Engineer", "Engineering", "17-2081"),
    ("marine-engineer", "Marine Engineer", "Engineering", "17-2121"),
    ("sociologist", "Sociologist", "Science", "19-3041"),
    ("political-scientist", "Political Scientist", "Science", "19-3094"),
    ("budget-analyst", "Budget Analyst", "Business", "13-2031"),
    ("logistician", "Logistician", "Business", "13-1081"),
    ("fashion-designer", "Fashion Designer", "Creative", "27-1022"),
    ("film-director", "Film & TV Director", "Creative", "27-2012"),
    ("sound-engineer", "Sound Engineer", "Creative", "27-4014"),
    ("bus-driver", "Bus Driver", "Transport", "53-3052"),
    ("bartender", "Bartender", "Hospitality", "35-3011"),
    ("waiter", "Waiter", "Hospitality", "35-3031"),
    ("correctional-officer", "Correctional Officer", "Public Service", "33-3012"),
    ("postal-worker", "Postal Worker", "Public Service", "43-5052"),
    # ── Batch 5: more professions ──
    ("cardiologist", "Cardiologist", "Healthcare", "29-1212"),
    ("ophthalmologist", "Ophthalmologist", "Healthcare", "29-1241"),
    ("physician-assistant", "Physician Assistant", "Healthcare", "29-1071"),
    ("nurse-anesthetist", "Nurse Anesthetist", "Healthcare", "29-1151"),
    ("urban-planner", "Urban Planner", "Public Service", "19-3051"),
    ("meteorologist", "Meteorologist", "Science", "19-2021"),
    ("technical-writer", "Technical Writer", "Creative", "27-3042"),
    ("animator", "Animator", "Creative", "27-1014"),
    ("insurance-agent", "Insurance Agent", "Business", "41-3021"),
    ("stockbroker", "Stockbroker", "Finance", "41-3031"),
    ("tax-preparer", "Tax Preparer", "Finance", "13-2082"),
    ("machinist", "Machinist", "Trades", "51-4041"),
    ("aircraft-mechanic", "Aircraft Mechanic", "Trades", "49-3011"),
    ("detective", "Detective", "Public Service", "33-3021"),
    ("school-counselor", "School Counselor", "Education", "21-1012"),
    ("elementary-teacher", "Elementary School Teacher", "Education", "25-2021"),
    # ── Batch 6: less-standard / specialist professions ──
    ("dance-instructor", "Dance Instructor", "Creative", "25-3021"),
    ("choreographer", "Choreographer", "Creative", "27-2032"),
    ("systems-engineer", "Systems Engineer", "Engineering", "17-2199"),
    ("actor", "Actor", "Creative", "27-2011"),
    ("dancer", "Dancer", "Creative", "27-2031"),
    ("music-director", "Music Director & Composer", "Creative", "27-2041"),
    ("tour-guide", "Tour Guide", "Hospitality", "39-7011"),
    ("air-traffic-controller", "Air Traffic Controller", "Transport", "53-2021"),
    ("ship-captain", "Ship Captain", "Transport", "53-5021"),
    ("farmer", "Farmer & Ranch Manager", "Management", "11-9013"),
    ("forester", "Forester", "Science", "19-1032"),
    ("geoscientist", "Geoscientist", "Science", "19-2042"),
    ("surveyor", "Surveyor", "Engineering", "17-1022"),
    ("nuclear-engineer", "Nuclear Engineer", "Engineering", "17-2161"),
    ("materials-engineer", "Materials Engineer", "Engineering", "17-2131"),
    ("epidemiologist", "Epidemiologist", "Healthcare", "19-1041"),
    ("athletic-trainer", "Athletic Trainer", "Healthcare", "29-9091"),
    ("funeral-director", "Funeral Director", "Services", "11-9171"),
    ("baker", "Baker", "Trades", "51-3011"),
    ("jeweler", "Jeweler", "Creative", "51-9071"),
    ("tailor", "Tailor & Dressmaker", "Creative", "51-6052"),
    ("florist", "Florist", "Creative", "27-1023"),
    ("makeup-artist", "Makeup Artist", "Creative", "39-5091"),
    ("curator", "Museum Curator", "Education", "25-4012"),
    ("zoologist", "Zoologist & Wildlife Biologist", "Science", "19-1023"),
]


def get_json(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60, context=CTX) as r:
        return json.loads(r.read().decode("utf-8"))


def wb_latest(indicator):
    """Return {iso3: (value, year)} picking the latest non-null (2015–2024)."""
    iso3 = ";".join(c[1] for c in COUNTRIES)
    url = (
        f"https://api.worldbank.org/v2/country/{iso3}/indicator/{indicator}"
        f"?format=json&per_page=4000&date=2015:2024"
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


def fetch_hdi():
    """UNDP HDI latest year per iso3 from the composite indices CSV."""
    url = "https://hdr.undp.org/sites/default/files/2023-24_HDR/HDR23-24_Composite_indices_complete_time_series.csv"
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=90, context=CTX) as r:
        data = r.read()
    try:
        raw = data.decode("utf-8-sig")
    except UnicodeDecodeError:
        raw = data.decode("cp1252", errors="replace")
    import csv

    reader = csv.DictReader(io.StringIO(raw))
    hdi_cols = sorted(
        [c for c in reader.fieldnames if c.startswith("hdi_") and c.split("_")[1].isdigit()],
        key=lambda c: int(c.split("_")[1]),
    )
    out = {}
    for row in reader:
        iso3 = row.get("iso3", "").strip()
        if not iso3:
            continue
        for col in reversed(hdi_cols):
            val = row.get(col, "").strip()
            if val not in ("", ".."):
                out[iso3] = (float(val), int(col.split("_")[1]))
                break
    return out


def fetch_bls_medians():
    """US median annual wage per SOC code from BLS OEWS national xlsx."""
    url = "https://www.bls.gov/oes/special-requests/oesm23nat.zip"
    req = urllib.request.Request(url, headers=UA)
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
    title_i = ci.get("OCC_TITLE")
    med_i = ci.get("A_MEDIAN")
    out = {}
    for row in rows:
        if code_i is None or code_i >= len(row):
            continue
        code = row[code_i]
        if not code:
            continue
        code = str(code).strip()
        raw = row[med_i] if med_i is not None and med_i < len(row) else None
        title = row[title_i] if title_i is not None and title_i < len(row) else ""
        median = None
        if isinstance(raw, (int, float)):
            median = int(raw)
        elif isinstance(raw, str):
            s = raw.replace(",", "").strip()
            if s == "#":  # BLS: wage >= $239,200/yr
                median = 239200
            elif s.isdigit():
                median = int(s)
        if median is not None:
            out[code] = (median, str(title).strip())
    return out


def main():
    print("Fetching World Bank GNI per capita (PPP)…")
    gni = wb_latest("NY.GNP.PCAP.PP.CD")
    print("Fetching World Bank PPP conversion factor…")
    ppp = wb_latest("PA.NUS.PPP")
    print("Fetching World Bank exchange rate…")
    fx = wb_latest("PA.NUS.FCRF")
    print("Fetching UNDP HDI…")
    hdi = fetch_hdi()
    print("Fetching BLS OEWS US medians…")
    bls = fetch_bls_medians()

    us_gni = gni["USA"][0]
    us_ppp = ppp.get("USA", (1.0, 0))[0]
    us_fx = fx.get("USA", (1.0, 0))[0]
    us_price = (us_ppp / us_fx) if us_fx else 1.0

    countries_out = []
    for iso2, iso3, name in COUNTRIES:
        g = gni.get(iso3)
        income_factor = round(g[0] / us_gni, 4) if g else None
        price = None
        if ppp.get(iso3) and fx.get(iso3) and fx[iso3][0]:
            price = (ppp[iso3][0] / fx[iso3][0]) / us_price
        cost = round(max(5, min(100, price * 60))) if price else None
        h = hdi.get(iso3)
        qol = round(h[0] * 100) if h else None
        countries_out.append({
            "code": iso2,
            "name": name,
            "incomeFactor": income_factor,
            "costOfLiving": cost,
            "qualityOfLife": qol,
            "gniPppUsd": round(g[0]) if g else None,
            "hdi": round(h[0], 3) if h else None,
            "years": {
                "gni": g[1] if g else None,
                "hdi": h[1] if h else None,
            },
        })

    occupations_out = []
    missing = []
    for occ_id, label, category, soc in OCCUPATIONS:
        rec = bls.get(soc)
        if rec is None:  # fall back to the broad SOC group (…x0)
            rec = bls.get(soc[:-1] + "0")
        us_median = rec[0] if rec else None
        if rec is None:
            missing.append((occ_id, soc))
        occupations_out.append({
            "id": occ_id,
            "label": label,
            "category": category,
            "soc": soc,
            "socTitle": rec[1] if rec else None,
            "usMedianUsd": us_median,
        })

    dataset = {
        "meta": {
            "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "currency": "USD",
            "measure": "gross annual; US medians (BLS) scaled by national income level",
            "methodology": (
                "Headline salary(occupation, country) = US median annual wage (BLS OEWS "
                "2023) × income_factor × local_price_level — estimated market pay in USD "
                "at the country's price level. income_factor = GNI per capita PPP (World "
                "Bank) relative to the US; local_price_level = World Bank relative price "
                "level (US = 1.0), also shown as the cost-of-living index (US = 60). The "
                "'real value' (purchasing-power) figure removes the price level: US median "
                "× income_factor. Quality of life = UNDP HDI × 100. All per-country, "
                "per-occupation values are ESTIMATES, not directly measured; because one "
                "US wage is scaled by national economics, the country ranking is similar "
                "across professions."
            ),
            "sources": [
                {"id": "worldbank", "name": "World Bank (World Development Indicators)",
                 "indicators": ["NY.GNP.PCAP.PP.CD", "PA.NUS.PPP", "PA.NUS.FCRF"],
                 "license": "CC BY 4.0", "url": "https://data.worldbank.org/"},
                {"id": "undp", "name": "UNDP Human Development Report (HDI)",
                 "license": "CC BY 3.0 IGO", "url": "https://hdr.undp.org/"},
                {"id": "bls", "name": "US BLS Occupational Employment and Wage Statistics (OEWS) May 2023",
                 "license": "Public domain", "url": "https://www.bls.gov/oes/"},
            ],
        },
        "countries": countries_out,
        "occupations": occupations_out,
    }

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(dataset, f, ensure_ascii=False, indent=2)

    print(f"\nWrote {OUT}")
    print(f"Countries: {len(countries_out)}  Occupations: {len(occupations_out)}")
    if missing:
        print("WARNING — no BLS median for:", missing)
    # quick sanity print
    for o in occupations_out[:12]:
        print(f"  {o['id']:22} {o['soc']:8} {str(o['usMedianUsd']):>8}  {o['socTitle']}")


if __name__ == "__main__":
    main()
