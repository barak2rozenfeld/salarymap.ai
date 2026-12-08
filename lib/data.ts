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

// Popular first. Add a profession by appending one line.
export const OCCUPATIONS: Occupation[] = [
  { id: "software-engineer", label: "Software Engineer", category: "Technology", baseUsd: 135000 },
  { id: "doctor", label: "Doctor", category: "Healthcare", baseUsd: 240000 },
  { id: "nurse", label: "Nurse", category: "Healthcare", baseUsd: 86000 },
  { id: "teacher", label: "Teacher", category: "Education", baseUsd: 58000 },
  { id: "data-scientist", label: "Data Scientist", category: "Technology", baseUsd: 140000 },
  { id: "product-manager", label: "Product Manager", category: "Business", baseUsd: 150000 },
  { id: "lawyer", label: "Lawyer", category: "Legal", baseUsd: 150000 },
  { id: "accountant", label: "Accountant", category: "Business", baseUsd: 78000 },
  { id: "mechanical-engineer", label: "Mechanical Engineer", category: "Engineering", baseUsd: 98000 },
  { id: "civil-engineer", label: "Civil Engineer", category: "Engineering", baseUsd: 92000 },
  { id: "electrical-engineer", label: "Electrical Engineer", category: "Engineering", baseUsd: 105000 },
  { id: "architect", label: "Architect", category: "Engineering", baseUsd: 95000 },
  { id: "web-developer", label: "Web Developer", category: "Technology", baseUsd: 95000 },
  { id: "financial-analyst", label: "Financial Analyst", category: "Business", baseUsd: 95000 },
  { id: "marketing-manager", label: "Marketing Manager", category: "Business", baseUsd: 110000 },
  { id: "sales-manager", label: "Sales Manager", category: "Business", baseUsd: 120000 },
  { id: "dentist", label: "Dentist", category: "Healthcare", baseUsd: 180000 },
  { id: "pharmacist", label: "Pharmacist", category: "Healthcare", baseUsd: 130000 },
  { id: "pilot", label: "Airline Pilot", category: "Transport", baseUsd: 160000 },
  { id: "graphic-designer", label: "Graphic Designer", category: "Creative", baseUsd: 60000 },
  { id: "chef", label: "Chef", category: "Hospitality", baseUsd: 55000 },
  { id: "electrician", label: "Electrician", category: "Trades", baseUsd: 62000 },
  { id: "plumber", label: "Plumber", category: "Trades", baseUsd: 60000 },
  { id: "police-officer", label: "Police Officer", category: "Public Service", baseUsd: 65000 },
  { id: "truck-driver", label: "Truck Driver", category: "Transport", baseUsd: 55000 },
];

export function salaryFor(occupationId: string, country: Country): number {
  const occ = OCCUPATIONS.find((o) => o.id === occupationId);
  if (!occ) return 0;
  return Math.round((occ.baseUsd * country.salaryFactor) / 1000) * 1000;
}

export function flagUrl(code: string, w = 80): string {
  return `https://flagcdn.com/w${w}/${code.toLowerCase()}.png`;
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
