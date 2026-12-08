// ─────────────────────────────────────────────────────────────
// REAL data, built by scripts/build_data.py → data/dataset.json.
// Sources: World Bank (GNI per-capita PPP, price levels), UNDP HDI,
// US BLS OEWS (occupation medians). See meta in dataset.json.
//
// Model: salary(occupation, country) = occupation.usMedianUsd * country.incomeFactor
// (per-country-per-occupation figures are ESTIMATES — see meta.methodology).
// Rebuild: `py scripts/build_data.py`.
// ─────────────────────────────────────────────────────────────
import dataset from "@/data/dataset.json";

export type Country = {
  code: string; // ISO-3166 alpha-2 (lowercased → flag)
  name: string;
  /** 0–100, higher = better quality of life (UNDP HDI × 100) */
  qualityOfLife: number;
  /** 0–100 relative price level (World Bank; US baseline = 60) */
  costOfLiving: number;
  /** national wage level relative to the US (World Bank GNI per capita, PPP) */
  incomeFactor: number;
};

export type Occupation = {
  id: string;
  label: string;
  category: string;
  /** US median gross annual wage (BLS OEWS) — scaled per country by incomeFactor */
  usMedianUsd: number;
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
    qualityOfLife: c.qualityOfLife as number,
    costOfLiving: c.costOfLiving as number,
    incomeFactor: c.incomeFactor as number,
  }));

export const OCCUPATIONS: Occupation[] = (dataset.occupations as RawOccupation[])
  .filter((o) => o.usMedianUsd != null)
  .map((o) => ({
    id: o.id,
    label: o.label,
    category: o.category,
    usMedianUsd: o.usMedianUsd as number,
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

export function salaryFor(occupationId: string, country: Country): number {
  const occ = OCCUPATIONS.find((o) => o.id === occupationId);
  if (!occ) return 0;
  return Math.round((occ.usMedianUsd * country.incomeFactor) / 1000) * 1000;
}

export function flagUrl(code: string, w = 80): string {
  return `https://flagcdn.com/w${w}/${code.toLowerCase()}.png`;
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
  value: (c: Country, salaryUsd: number) => number;
};

export const METRICS: Metric[] = [
  {
    id: "quality-of-life",
    label: "Quality of life",
    axisLabel: "QUALITY OF LIFE →",
    value: (c) => c.qualityOfLife,
  },
  {
    id: "cost-of-living",
    label: "Cost of living",
    axisLabel: "← AFFORDABLE        COST OF LIVING →",
    value: (c) => c.costOfLiving,
  },
  {
    id: "take-home",
    label: "Real spending power",
    axisLabel: "REAL SPENDING POWER →",
    value: (c, salary) => {
      const adjusted = salary / (0.4 + (c.costOfLiving / 100) * 1.2);
      return Math.max(4, Math.min(100, adjusted / 2600));
    },
  },
];

export type Point = {
  code: string;
  name: string;
  salary: number;
  x: number; // 0–100 metric value
};

export function buildPoints(occupationId: string, metric: Metric): Point[] {
  return COUNTRIES.map((c) => {
    const salary = salaryFor(occupationId, c);
    return { code: c.code, name: c.name, salary, x: metric.value(c, salary) };
  });
}

/** Points sorted by salary, high → low (for the "salary only" ranking view). */
export function buildRanking(occupationId: string): Point[] {
  return COUNTRIES.map((c) => ({
    code: c.code,
    name: c.name,
    salary: salaryFor(occupationId, c),
    x: 0,
  })).sort((a, b) => b.salary - a.salary);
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

/** Cost-of-living-adjusted salary; reference index 60 is neutral. */
function adjustFor(gross: number, costOfLiving: number): number {
  return Math.round((gross * (60 / costOfLiving)) / 1000) * 1000;
}

export function buildTable(occupationId: string): TableRow[] {
  return COUNTRIES.map((c) => {
    const gross = salaryFor(occupationId, c);
    return {
      code: c.code,
      name: c.name,
      gross,
      monthly: Math.round(gross / 12 / 100) * 100,
      costOfLiving: c.costOfLiving,
      qualityOfLife: c.qualityOfLife,
      adjusted: adjustFor(gross, c.costOfLiving),
    };
  }).sort((a, b) => b.gross - a.gross);
}

export type KeyStats = {
  highest: TableRow;
  lowest: TableRow;
  bestValue: TableRow; // highest cost-of-living-adjusted salary
  average: number;
};

export function keyStats(rows: TableRow[]): KeyStats | null {
  if (!rows.length) return null;
  const average = Math.round(rows.reduce((s, r) => s + r.gross, 0) / rows.length);
  const bestValue = [...rows].sort((a, b) => b.adjusted - a.adjusted)[0];
  return { highest: rows[0], lowest: rows[rows.length - 1], bestValue, average };
}
