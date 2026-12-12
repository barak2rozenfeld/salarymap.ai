// ─────────────────────────────────────────────────────────────
// REAL data, built by scripts/build_data.py → data/dataset.json.
// Sources: World Bank (GNI per-capita PPP, price levels), UNDP HDI,
// US BLS OEWS (occupation medians), ILOSTAT (occupational pay structure,
// data/ilo_earnings.json via scripts/build_ilo.py). See meta in dataset.json.
//
// Model: salary(occupation, country) = occupation.usMedianUsd * country.incomeFactor
//        * ILOSTAT occupation-group tilt
// (per-country-per-occupation figures are ESTIMATES — see meta.methodology).
// Rebuild: `py scripts/build_data.py`.
// ─────────────────────────────────────────────────────────────
import dataset from "@/data/dataset.json";
import ilo from "@/data/ilo_earnings.json";

export type Region =
  | "europe"
  | "americas"
  | "asia"
  | "middle-east"
  | "africa"
  | "oceania";

export const REGIONS: Region[] = [
  "europe",
  "americas",
  "asia",
  "middle-east",
  "africa",
  "oceania",
];

const REGION_BY_CODE: Record<string, Region> = {
  // Europe
  CH: "europe", DK: "europe", DE: "europe", NL: "europe", GB: "europe",
  SE: "europe", FI: "europe", IE: "europe", ES: "europe", PT: "europe",
  FR: "europe", IT: "europe", NO: "europe", AT: "europe", BE: "europe",
  LU: "europe", PL: "europe", CZ: "europe", GR: "europe", IS: "europe",
  EE: "europe", LT: "europe", LV: "europe", SI: "europe", SK: "europe",
  HU: "europe", RO: "europe", BG: "europe", HR: "europe", CY: "europe",
  MT: "europe", RS: "europe", UA: "europe", AL: "europe", MK: "europe",
  BA: "europe", ME: "europe", GE: "europe", AM: "europe", AZ: "europe",
  MD: "europe", RU: "europe", BY: "europe",
  // Americas
  US: "americas", CA: "americas", BR: "americas", MX: "americas",
  AR: "americas", CL: "americas", CO: "americas", PE: "americas",
  CR: "americas", UY: "americas", PA: "americas", DO: "americas",
  EC: "americas", GT: "americas", PY: "americas", BO: "americas",
  JM: "americas", TT: "americas", SV: "americas", HN: "americas",
  NI: "americas",
  // Asia
  SG: "asia", JP: "asia", KR: "asia", IN: "asia", CN: "asia", ID: "asia",
  TH: "asia", VN: "asia", PH: "asia", HK: "asia", MY: "asia", KZ: "asia",
  LK: "asia", BD: "asia", PK: "asia", MN: "asia", NP: "asia", KH: "asia",
  UZ: "asia", BN: "asia", LA: "asia", BT: "asia", MV: "asia", KG: "asia",
  TJ: "asia",
  // Middle East
  IL: "middle-east", AE: "middle-east", SA: "middle-east", QA: "middle-east",
  KW: "middle-east", BH: "middle-east", OM: "middle-east", JO: "middle-east",
  TR: "middle-east", IQ: "middle-east", IR: "middle-east", LB: "middle-east",
  // Africa
  ZA: "africa", EG: "africa", MA: "africa", KE: "africa", NG: "africa",
  GH: "africa", TN: "africa", ET: "africa", TZ: "africa", SN: "africa",
  UG: "africa", ZM: "africa", DZ: "africa", BW: "africa", NA: "africa",
  RW: "africa", CI: "africa", CM: "africa", MU: "africa", MZ: "africa",
  AO: "africa", MG: "africa", GA: "africa", ZW: "africa", BJ: "africa",
  MW: "africa",
  // Oceania
  AU: "oceania", NZ: "oceania", FJ: "oceania", PG: "oceania",
};

export function regionOf(code: string): Region | undefined {
  return REGION_BY_CODE[code.toUpperCase()];
}

export type Country = {
  code: string; // ISO-3166 alpha-2 (lowercased → flag)
  name: string;
  region?: Region;
  /** 0–100, higher = better quality of life (UNDP HDI × 100) */
  qualityOfLife: number;
  /** 0–100 relative price level (World Bank; US baseline = 60) */
  costOfLiving: number;
  /** national wage level relative to the US (World Bank GNI per capita, PPP) */
  incomeFactor: number;
};

/** Wage-distribution shape as ratios to the median (p50 = 1.0). US BLS OEWS. */
export type Spread = { p10: number; p25: number; p50: number; p75: number; p90: number };

export type Occupation = {
  id: string;
  label: string;
  category: string;
  /** US median gross annual wage (BLS OEWS) — scaled per country by incomeFactor */
  usMedianUsd: number;
  /** US BLS percentile shape (ratios to median); null when BLS has no percentiles. */
  spread: Spread | null;
};

export type DatasetMeta = {
  generatedAt: string;
  currency: string;
  measure: string;
  methodology: string;
  sources: { id: string; name: string; license: string; url: string }[];
};

export const DATASET_META = dataset.meta as DatasetMeta;

// Only keep countries that have the full set of real values (never fabricate).
export const COUNTRIES: Country[] = (dataset.countries as RawCountry[])
  .filter(
    (c) => c.incomeFactor != null && c.costOfLiving != null && c.qualityOfLife != null,
  )
  .map((c) => ({
    code: c.code,
    name: c.name,
    region: regionOf(c.code),
    qualityOfLife: c.qualityOfLife as number,
    costOfLiving: c.costOfLiving as number,
    incomeFactor: c.incomeFactor as number,
  }));

/** Countries in a region, or all of them when region is null. */
export function countriesIn(region: Region | null): Country[] {
  return region ? COUNTRIES.filter((c) => c.region === region) : COUNTRIES;
}

export const OCCUPATIONS: Occupation[] = (dataset.occupations as RawOccupation[])
  .filter((o) => o.usMedianUsd != null)
  .map((o) => ({
    id: o.id,
    label: o.label,
    category: o.category,
    usMedianUsd: o.usMedianUsd as number,
    spread: o.spread ?? null,
  }));

type RawCountry = {
  code: string;
  name: string;
  incomeFactor: number | null;
  costOfLiving: number | null;
  qualityOfLife: number | null;
};
type RawOccupation = {
  id: string;
  label: string;
  category: string;
  usMedianUsd: number | null;
  spread?: Spread | null;
};

/** Display order for category groups in the picker (popular groups first). */
export const CATEGORY_ORDER = [
  "Technology",
  "Healthcare",
  "Engineering",
  "Business",
  "Management",
  "Finance",
  "Science",
  "Legal",
  "Education",
  "Creative",
  "Trades",
  "Transport",
  "Hospitality",
  "Services",
  "Public Service",
] as const;

/** Occupations grouped by category in display order (for grouped pickers). */
export function occupationsByCategory(): { category: string; items: Occupation[] }[] {
  return CATEGORY_ORDER.map((category) => ({
    category,
    items: OCCUPATIONS.filter((o) => o.category === category),
  })).filter((g) => g.items.length > 0);
}

const OCC_BY_ID: Map<string, Occupation> = new Map(OCCUPATIONS.map((o) => [o.id, o]));

/**
 * CANONICAL SALARY ENGINE — single source of truth. Full precision internally;
 * round only for display.
 *
 *   incomeFactor = GNI per-capita PPP ratio to the US  → a REAL (purchasing-power) ratio
 *   priceRatio   = costOfLiving / 60   (US price base = 60)
 *   identity:      nominalUSD = pppUSD × priceRatio
 *
 * PPP already embeds the cost-of-living adjustment, so purchasing power = pppUSD,
 * computed ONCE (no second cost-of-living division — this removes the previous
 * double-counting). GNI-derived figures remain a low-confidence fallback (Tier 4).
 */
type IloCountry = { year: number; source: string; total: number; groups: Record<string, number> };
const ILO_BY_COUNTRY = ilo.byCountry as Record<string, IloCountry>;
const ILO_GROUP = ilo.occupationGroup as Record<string, string>;

/**
 * Occupational pay-structure tilt from ILOSTAT: how the occupation's ISCO-08
 * major group is paid relative to all occupations in this country, versus the
 * same relation in the US. 1 when the country or group has no ILOSTAT data.
 * Only the structure is used — ILOSTAT levels mix net/gross and part-time
 * definitions across national surveys, so the country level stays GNI-based.
 */
function occupationTilt(occ: Occupation, c: Country): number {
  const e = ILO_BY_COUNTRY[c.code];
  const g = e?.groups[ILO_GROUP[occ.id]];
  return e && g ? g / e.total : 1;
}

export function pppSalaryRaw(occ: Occupation, c: Country): number {
  // international $, US price base (purchasing power)
  return occ.usMedianUsd * c.incomeFactor * occupationTilt(occ, c);
}
export function nominalSalaryRaw(occ: Occupation, c: Country): number {
  return pppSalaryRaw(occ, c) * (c.costOfLiving / 60); // market USD at the local price level
}
/** Round for presentation only (nearest $100 — reduces spurious ties from $1,000 rounding). */
export function roundSalary(n: number): number {
  return Math.round(n / 100) * 100;
}

/** Headline salary = NOMINAL gross annual USD (what the role nominally pays, FX-converted). */
export function salaryFor(occupationId: string, country: Country): number {
  const occ = OCC_BY_ID.get(occupationId);
  if (!occ) return 0;
  return roundSalary(nominalSalaryRaw(occ, country));
}
/** Real purchasing-power salary (PPP international $, US price base) — computed once. */
export function realSalaryFor(occupationId: string, country: Country): number {
  const occ = OCC_BY_ID.get(occupationId);
  if (!occ) return 0;
  return roundSalary(pppSalaryRaw(occ, country));
}

/**
 * ILLUSTRATIVE pay distribution for a role in a country: the real US BLS
 * percentile shape scaled to the country's modelled median (nominal gross USD).
 * The shape is US-derived (not measured locally) and must be labelled as such.
 * Returns null when the occupation has no BLS percentiles — never fabricated.
 */
export function salaryDistribution(occupationId: string, country: Country): Spread | null {
  const occ = OCC_BY_ID.get(occupationId);
  if (!occ || !occ.spread) return null;
  const base = nominalSalaryRaw(occ, country);
  const s = occ.spread;
  return {
    p10: roundSalary(base * s.p10),
    p25: roundSalary(base * s.p25),
    p50: roundSalary(base * s.p50),
    p75: roundSalary(base * s.p75),
    p90: roundSalary(base * s.p90),
  };
}

// Self-hosted under public/flags (see scripts/gen_flags.mjs), so no visitor IP
// ever reaches a third-party flag CDN. SVG stays crisp at any size; the width
// arg is kept for call-site compatibility but is no longer needed.
export function flagUrl(code: string, _w = 80): string {
  return `/flags/${code.toLowerCase()}.svg`;
}

/**
 * Lowercase a job label for mid-sentence use WITHOUT mangling acronyms
 * (AI, UX, IT, HR, QA, CEO) or mixed-case tokens (DevOps).
 * "AI Engineer" → "AI engineer", "UX Designer" → "UX designer".
 */
export function lowerLabel(label: string): string {
  return label
    .split(" ")
    .map((w) => {
      const letters = w.replace(/[^A-Za-z]/g, "");
      const isAcronym = letters.length >= 2 && letters === letters.toUpperCase();
      const hasInnerCap = /[a-z][A-Z]/.test(w); // DevOps, iOS…
      return isAcronym || hasInnerCap ? w : w.toLowerCase();
    })
    .join(" ");
}

// Letters whose spoken name starts with a vowel sound (for acronyms: "an AI").
const VOWEL_SOUND_LETTERS = new Set(["A", "E", "F", "H", "I", "L", "M", "N", "O", "R", "S", "X"]);

/** English indefinite article ("a"/"an") for a job label, acronym-aware. */
export function indefiniteArticle(label: string): "a" | "an" {
  const first = label.trim().split(/\s+/)[0] ?? "";
  const letters = first.replace(/[^A-Za-z]/g, "");
  if (!letters) return "a";
  const isAcronym = letters.length >= 2 && letters === letters.toUpperCase();
  if (isAcronym) return VOWEL_SOUND_LETTERS.has(letters[0]) ? "an" : "a";
  const lw = letters.toLowerCase();
  if (lw.startsWith("u")) return "a"; // "a university professor", "a unit…"
  return /^[aeio]/.test(lw) ? "an" : "a";
}

// Explicit locale → deterministic on server & client (avoids hydration drift).
const usdFormatter = new Intl.NumberFormat("en-US");
export function formatUsd(n: number): string {
  return `$${usdFormatter.format(n)}`;
}

// ── X-axis metrics the user can "Compare by" ──────────────────
export type MetricId = "quality-of-life" | "cost-of-living" | "take-home";

export type Metric = {
  id: MetricId;
  label: string;
  axisLabel: string;
  /** Whether a higher x-value is "better" (drives the good quadrant + best pick). */
  higherIsBetter: boolean;
  /** Short tag shown in the winning quadrant of the scatter. */
  goodQuadrant: string;
  value: (c: Country, salaryUsd: number) => number;
};

export const METRICS: Metric[] = [
  {
    id: "quality-of-life",
    label: "Quality of life",
    axisLabel: "QUALITY OF LIFE →",
    higherIsBetter: true,
    goodQuadrant: "HIGH PAY · GREAT LIFE",
    value: (c) => c.qualityOfLife,
  },
  {
    id: "cost-of-living",
    label: "Cost of living",
    axisLabel: "← AFFORDABLE        COST OF LIVING →",
    higherIsBetter: false,
    goodQuadrant: "HIGH PAY · AFFORDABLE",
    value: (c) => c.costOfLiving,
  },
  {
    id: "take-home",
    label: "Real spending power",
    axisLabel: "REAL SPENDING POWER (US = 100) →",
    higherIsBetter: true,
    goodQuadrant: "HIGH PAY · STRONG VALUE",
    // Purchasing power relative to the US = incomeFactor (pppSalary ratio to the US,
    // occupation-independent). Principled 0–100 index — no magic constants.
    value: (c) => Math.max(2, Math.min(100, Math.round(c.incomeFactor * 100))),
  },
];

export type Point = {
  code: string;
  name: string;
  salary: number;
  x: number; // 0–100 metric value
};

export function buildPoints(
  occupationId: string,
  metric: Metric,
  countries: Country[] = COUNTRIES,
): Point[] {
  return countries.map((c) => {
    const salary = salaryFor(occupationId, c);
    return { code: c.code, name: c.name, salary, x: metric.value(c, salary) };
  });
}

/** Points sorted by salary, high → low (for the "salary only" ranking view). */
export function buildRanking(
  occupationId: string,
  countries: Country[] = COUNTRIES,
): Point[] {
  return countries
    .map((c) => ({
      code: c.code,
      name: c.name,
      salary: salaryFor(occupationId, c),
      x: 0,
    }))
    .sort((a, b) => b.salary - a.salary);
}

// ── Full per-country breakdown (data table + key stats) ───────
export type TableRow = {
  code: string;
  name: string;
  gross: number; // gross annual USD
  monthly: number; // gross monthly USD
  costOfLiving: number; // 0–100 index
  qualityOfLife: number; // 0–100 index
  adjusted: number; // cost-of-living-adjusted annual USD (purchasing power)
};

export function buildTable(
  occupationId: string,
  countries: Country[] = COUNTRIES,
): TableRow[] {
  const occ = OCC_BY_ID.get(occupationId);
  if (!occ) return [];
  return countries
    .map((c) => {
      const grossRaw = nominalSalaryRaw(occ, c); // nominal (headline)
      const pppRaw = pppSalaryRaw(occ, c); // purchasing power (computed once)
      return {
        code: c.code,
        name: c.name,
        gross: roundSalary(grossRaw),
        monthly: Math.round(grossRaw / 12 / 10) * 10,
        costOfLiving: c.costOfLiving,
        qualityOfLife: c.qualityOfLife,
        adjusted: roundSalary(pppRaw), // cost-of-living-adjusted = PPP purchasing power
      };
    })
    .sort((a, b) => b.gross - a.gross);
}

export type KeyStats = {
  highest: TableRow;
  lowest: TableRow;
  bestValue: TableRow; // highest cost-of-living-adjusted salary
  average: number;
};

export function keyStats(rows: TableRow[]): KeyStats | null {
  if (!rows.length) return null;
  // Unweighted mean across the rows in view (each country counts equally);
  // rounded to the nearest $100 to avoid implying false precision.
  const average = roundSalary(rows.reduce((s, r) => s + r.gross, 0) / rows.length);
  const bestValue = [...rows].sort((a, b) => b.adjusted - a.adjusted)[0];
  return { highest: rows[0], lowest: rows[rows.length - 1], bestValue, average };
}
