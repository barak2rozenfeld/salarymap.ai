// ─────────────────────────────────────────────────────────────
// Illustrative data for the SalaryMap.ai hero proof-of-concept.
// NOT real figures — placeholder values to build & feel the UX.
// See docs/04-data.md + docs/DATA_SOURCES.md for the real-data plan.
//
// Model: salary(occupation, country) = occupation.baseUsd * country.salaryFactor.
// Adding a profession = ONE line in OCCUPATIONS. Adding a country = ONE line.
// ─────────────────────────────────────────────────────────────

export type Country = {
  code: string; // ISO-3166 alpha-2 (lowercased → flag)
  name: string;
  /** 0–100, higher = better quality of life (illustrative) */
  qualityOfLife: number;
  /** 0–100, higher = more expensive to live (illustrative) */
  costOfLiving: number;
  /** relative wage level, US = 1.00 (illustrative) */
  salaryFactor: number;
};

export type Occupation = {
  id: string;
  label: string;
  category: string;
  /** reference gross annual USD (≈ US level); other countries scale from this */
  baseUsd: number;
};

export const COUNTRIES: Country[] = [
  { code: "CH", name: "Switzerland", qualityOfLife: 84, costOfLiving: 95, salaryFactor: 1.05 },
  { code: "US", name: "United States", qualityOfLife: 46, costOfLiving: 76, salaryFactor: 1.0 },
  { code: "DK", name: "Denmark", qualityOfLife: 88, costOfLiving: 83, salaryFactor: 0.8 },
  { code: "AU", name: "Australia", qualityOfLife: 80, costOfLiving: 73, salaryFactor: 0.82 },
  { code: "DE", name: "Germany", qualityOfLife: 66, costOfLiving: 66, salaryFactor: 0.7 },
  { code: "NL", name: "Netherlands", qualityOfLife: 78, costOfLiving: 74, salaryFactor: 0.72 },
  { code: "CA", name: "Canada", qualityOfLife: 74, costOfLiving: 68, salaryFactor: 0.78 },
  { code: "GB", name: "United Kingdom", qualityOfLife: 54, costOfLiving: 71, salaryFactor: 0.68 },
  { code: "SE", name: "Sweden", qualityOfLife: 83, costOfLiving: 72, salaryFactor: 0.65 },
  { code: "FI", name: "Finland", qualityOfLife: 92, costOfLiving: 70, salaryFactor: 0.62 },
  { code: "IE", name: "Ireland", qualityOfLife: 72, costOfLiving: 80, salaryFactor: 0.85 },
  { code: "SG", name: "Singapore", qualityOfLife: 76, costOfLiving: 90, salaryFactor: 0.7 },
  { code: "IL", name: "Israel", qualityOfLife: 60, costOfLiving: 78, salaryFactor: 0.62 },
  { code: "JP", name: "Japan", qualityOfLife: 68, costOfLiving: 64, salaryFactor: 0.58 },
  { code: "ES", name: "Spain", qualityOfLife: 38, costOfLiving: 52, salaryFactor: 0.42 },
  { code: "PT", name: "Portugal", qualityOfLife: 30, costOfLiving: 48, salaryFactor: 0.34 },
];

/** Display order for category groups in the picker (popular groups first). */
export const CATEGORY_ORDER = [
  "Technology",
  "Healthcare",
  "Engineering",
  "Business",
  "Finance",
  "Science",
  "Legal",
  "Education",
  "Creative",
  "Trades",
  "Transport",
  "Hospitality",
  "Public Service",
] as const;

// Popular first. Add a profession by appending one line.
export const OCCUPATIONS: Occupation[] = [
  // ── Technology ──
  { id: "software-engineer", label: "Software Engineer", category: "Technology", baseUsd: 135000 },
  { id: "data-scientist", label: "Data Scientist", category: "Technology", baseUsd: 140000 },
  { id: "web-developer", label: "Web Developer", category: "Technology", baseUsd: 95000 },
  { id: "devops-engineer", label: "DevOps Engineer", category: "Technology", baseUsd: 130000 },
  { id: "cybersecurity-analyst", label: "Cybersecurity Analyst", category: "Technology", baseUsd: 120000 },
  { id: "ux-designer", label: "UX Designer", category: "Technology", baseUsd: 105000 },
  { id: "qa-engineer", label: "QA Engineer", category: "Technology", baseUsd: 92000 },
  { id: "it-support", label: "IT Support Specialist", category: "Technology", baseUsd: 60000 },
  // ── Healthcare ──
  { id: "doctor", label: "Doctor", category: "Healthcare", baseUsd: 240000 },
  { id: "surgeon", label: "Surgeon", category: "Healthcare", baseUsd: 320000 },
  { id: "nurse", label: "Nurse", category: "Healthcare", baseUsd: 86000 },
  { id: "dentist", label: "Dentist", category: "Healthcare", baseUsd: 180000 },
  { id: "pharmacist", label: "Pharmacist", category: "Healthcare", baseUsd: 130000 },
  { id: "veterinarian", label: "Veterinarian", category: "Healthcare", baseUsd: 110000 },
  { id: "physiotherapist", label: "Physiotherapist", category: "Healthcare", baseUsd: 85000 },
  { id: "psychologist", label: "Psychologist", category: "Healthcare", baseUsd: 95000 },
  // ── Engineering ──
  { id: "mechanical-engineer", label: "Mechanical Engineer", category: "Engineering", baseUsd: 98000 },
  { id: "civil-engineer", label: "Civil Engineer", category: "Engineering", baseUsd: 92000 },
  { id: "electrical-engineer", label: "Electrical Engineer", category: "Engineering", baseUsd: 105000 },
  { id: "architect", label: "Architect", category: "Engineering", baseUsd: 95000 },
  { id: "aerospace-engineer", label: "Aerospace Engineer", category: "Engineering", baseUsd: 118000 },
  { id: "chemical-engineer", label: "Chemical Engineer", category: "Engineering", baseUsd: 108000 },
  // ── Business ──
  { id: "product-manager", label: "Product Manager", category: "Business", baseUsd: 150000 },
  { id: "marketing-manager", label: "Marketing Manager", category: "Business", baseUsd: 110000 },
  { id: "sales-manager", label: "Sales Manager", category: "Business", baseUsd: 120000 },
  { id: "hr-manager", label: "HR Manager", category: "Business", baseUsd: 100000 },
  { id: "business-analyst", label: "Business Analyst", category: "Business", baseUsd: 95000 },
  { id: "management-consultant", label: "Management Consultant", category: "Business", baseUsd: 145000 },
  // ── Finance ──
  { id: "accountant", label: "Accountant", category: "Finance", baseUsd: 78000 },
  { id: "financial-analyst", label: "Financial Analyst", category: "Finance", baseUsd: 95000 },
  { id: "investment-banker", label: "Investment Banker", category: "Finance", baseUsd: 200000 },
  { id: "actuary", label: "Actuary", category: "Finance", baseUsd: 125000 },
  { id: "economist", label: "Economist", category: "Finance", baseUsd: 115000 },
  // ── Science ──
  { id: "research-scientist", label: "Research Scientist", category: "Science", baseUsd: 100000 },
  { id: "biologist", label: "Biologist", category: "Science", baseUsd: 82000 },
  { id: "chemist", label: "Chemist", category: "Science", baseUsd: 85000 },
  // ── Legal ──
  { id: "lawyer", label: "Lawyer", category: "Legal", baseUsd: 150000 },
  { id: "paralegal", label: "Paralegal", category: "Legal", baseUsd: 60000 },
  // ── Education ──
  { id: "teacher", label: "Teacher", category: "Education", baseUsd: 58000 },
  { id: "professor", label: "University Professor", category: "Education", baseUsd: 105000 },
  // ── Creative ──
  { id: "graphic-designer", label: "Graphic Designer", category: "Creative", baseUsd: 60000 },
  { id: "photographer", label: "Photographer", category: "Creative", baseUsd: 52000 },
  { id: "journalist", label: "Journalist", category: "Creative", baseUsd: 58000 },
  // ── Trades ──
  { id: "electrician", label: "Electrician", category: "Trades", baseUsd: 62000 },
  { id: "plumber", label: "Plumber", category: "Trades", baseUsd: 60000 },
  { id: "carpenter", label: "Carpenter", category: "Trades", baseUsd: 56000 },
  { id: "welder", label: "Welder", category: "Trades", baseUsd: 58000 },
  // ── Transport ──
  { id: "pilot", label: "Airline Pilot", category: "Transport", baseUsd: 160000 },
  { id: "truck-driver", label: "Truck Driver", category: "Transport", baseUsd: 55000 },
  { id: "flight-attendant", label: "Flight Attendant", category: "Transport", baseUsd: 50000 },
  // ── Hospitality ──
  { id: "chef", label: "Chef", category: "Hospitality", baseUsd: 55000 },
  { id: "hotel-manager", label: "Hotel Manager", category: "Hospitality", baseUsd: 70000 },
  // ── Public Service ──
  { id: "police-officer", label: "Police Officer", category: "Public Service", baseUsd: 65000 },
  { id: "firefighter", label: "Firefighter", category: "Public Service", baseUsd: 60000 },
  { id: "social-worker", label: "Social Worker", category: "Public Service", baseUsd: 55000 },
];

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
  return Math.round((occ.baseUsd * country.salaryFactor) / 1000) * 1000;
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
