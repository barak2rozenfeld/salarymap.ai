// ─────────────────────────────────────────────────────────────
// Illustrative data for the SalaryMap.ai hero proof-of-concept.
// NOT real figures — placeholder values to build & feel the UX.
// See docs/04-data.md for the real-data plan.
// ─────────────────────────────────────────────────────────────

export type Country = {
  code: string; // ISO-ish 2-letter
  name: string;
  /** 0–100, higher = better quality of life (illustrative) */
  qualityOfLife: number;
  /** 0–100, higher = more expensive to live (illustrative) */
  costOfLiving: number;
};

export type Occupation = {
  id: string;
  label: string;
};

export const COUNTRIES: Country[] = [
  { code: "CH", name: "Switzerland", qualityOfLife: 84, costOfLiving: 95 },
  { code: "DK", name: "Denmark", qualityOfLife: 88, costOfLiving: 83 },
  { code: "NL", name: "Netherlands", qualityOfLife: 78, costOfLiving: 74 },
  { code: "FI", name: "Finland", qualityOfLife: 92, costOfLiving: 70 },
  { code: "DE", name: "Germany", qualityOfLife: 66, costOfLiving: 66 },
  { code: "GB", name: "United Kingdom", qualityOfLife: 54, costOfLiving: 71 },
  { code: "US", name: "United States", qualityOfLife: 46, costOfLiving: 76 },
  { code: "IL", name: "Israel", qualityOfLife: 60, costOfLiving: 78 },
  { code: "ES", name: "Spain", qualityOfLife: 38, costOfLiving: 52 },
  { code: "PT", name: "Portugal", qualityOfLife: 30, costOfLiving: 48 },
];

export const OCCUPATIONS: Occupation[] = [
  { id: "software-engineer", label: "Software Engineer" },
  { id: "mechanical-engineer", label: "Mechanical Engineer" },
  { id: "doctor", label: "Doctor" },
  { id: "product-manager", label: "Product Manager" },
  { id: "teacher", label: "Teacher" },
  { id: "nurse", label: "Nurse" },
];

// Gross annual salary in USD, per occupation per country code (illustrative).
export const SALARIES: Record<string, Record<string, number>> = {
  "software-engineer": {
    CH: 142000, DK: 108000, NL: 85000, FI: 66000, DE: 95000,
    GB: 80000, US: 135000, IL: 72000, ES: 46000, PT: 38000,
  },
  "mechanical-engineer": {
    CH: 128000, DK: 92000, NL: 83000, FI: 70000, SE: 74000, DE: 88000,
    CA: 78000, AU: 86000, GB: 72000, US: 98000, IL: 68000, ES: 42000,
    PT: 34000, SG: 72000,
  },
  doctor: {
    CH: 210000, DK: 130000, NL: 128000, FI: 112000, SE: 118000, DE: 160000,
    CA: 185000, AU: 175000, GB: 120000, US: 240000, IL: 115000, ES: 78000,
    PT: 62000, SG: 150000,
  },
  "product-manager": {
    CH: 150000, DK: 105000, NL: 98000, FI: 88000, SE: 92000, DE: 100000,
    CA: 104000, AU: 110000, GB: 96000, US: 150000, IL: 102000, ES: 58000,
    PT: 46000, SG: 108000,
  },
  teacher: {
    CH: 85000, DK: 58000, NL: 52000, FI: 46000, SE: 48000, DE: 62000,
    CA: 56000, AU: 60000, GB: 44000, US: 58000, IL: 36000, ES: 32000,
    PT: 27000, SG: 50000,
  },
  nurse: {
    CH: 92000, DK: 62000, NL: 56000, FI: 48000, SE: 50000, DE: 58000,
    CA: 72000, AU: 76000, GB: 42000, US: 86000, IL: 40000, ES: 33000,
    PT: 26000, SG: 54000,
  },
};

// ── X-axis metrics the user can "Compare by" ──────────────────
export type MetricId = "quality-of-life" | "cost-of-living" | "take-home";

export type Metric = {
  id: MetricId;
  label: string;
  axisLabel: string;
  /** compute the x value (0–100 scale) for a country given the salary */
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
    axisLabel: "← MORE AFFORDABLE   ·   COST OF LIVING →",
    value: (c) => c.costOfLiving,
  },
  {
    id: "take-home",
    label: "Real spending power",
    axisLabel: "REAL SPENDING POWER →",
    // salary adjusted down by how expensive the country is → normalized 0–100
    value: (c, salary) => {
      const adjusted = salary / (0.4 + (c.costOfLiving / 100) * 1.2);
      return Math.max(4, Math.min(100, (adjusted / 2600)));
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
  const salaries = SALARIES[occupationId] ?? {};
  return COUNTRIES.filter((c) => salaries[c.code] != null).map((c) => {
    const salary = salaries[c.code];
    return { code: c.code, name: c.name, salary, x: metric.value(c, salary) };
  });
}
