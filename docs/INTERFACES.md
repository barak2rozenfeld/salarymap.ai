# Component & Module Interfaces — SalaryMap.ai

Contracts between agents. Keep stable; changes need Architect sign-off.

## Shared types (`lib/types.ts`)
```ts
export type MetricId = "quality-of-life" | "cost-of-living" | "take-home";
export interface Occupation { id: string; label: string; category?: string;
  iscoCode?: string; description?: string; }
export interface Country { code: string; name: string; iso3?: string;
  currency?: string; region?: string; }
export interface CountrySalary { grossMedian: number; min?: number; max?: number;
  byExperience?: Record<"junior"|"mid"|"senior", number>; }
export interface SalaryFile { occupationId: string; currency: string;
  source: string; updated: string; byCountry: Record<string, CountrySalary>; }
export interface ChartPoint { code: string; name: string; salary: number; x: number; }
```

## Data access (`lib/data.ts`) — Data Eng ↔ Frontend
```ts
getOccupations(): Occupation[]
getCountries(): Country[]
getSalaryFile(occupationId: string): SalaryFile | null
buildPoints(occupationId: string, metric: MetricId): ChartPoint[]  // x in 0–100
```

## EChart wrapper (`components/EChart.tsx`) — Frontend
```ts
interface EChartProps { option: unknown; className?: string;
  onPointClick?: (code: string) => void; }  // lazy-loads echarts, applies theme
```

## UI components — Frontend
```ts
// components/Dropdown.tsx
interface Option { id: string; label: string }
interface DropdownProps { caption: string; value: string; options: Option[];
  onChange: (id: string) => void }
// components/SalaryScatter.tsx  (builds the ECharts option from points)
interface SalaryScatterProps { points: ChartPoint[]; metric: MetricId }
```

## Ads & analytics — Monetization
```ts
// lib/ads.config.ts
interface AdSlotDef { id: string; placement: "above"|"below"|"in-content"; enabled: boolean }
// components/ads/AdSlot.tsx
interface AdSlotProps { slot: AdSlotDef; className?: string }   // reserves fixed height
// components/analytics/Analytics.tsx  — reads NEXT_PUBLIC_GA_ID; no-op if absent
```

## SEO — SEO agent
```ts
// lib/seo/meta.ts
buildMeta(input: { kind: "salary"|"compare"|"cost"; occupation?: Occupation;
  country?: Country }): Metadata
buildJsonLd(input): object        // Dataset / FAQPage / Table
// app/sitemap.ts, app/robots.ts   — generated from getOccupations()/getCountries()
```

## i18n — Frontend + SEO (see `docs/I18N.md`)
```ts
// lib/i18n/config.ts
locales: readonly string[]; defaultLocale: string; rtlLocales: readonly string[]
localeLabels: Record<string,string>; localePrefix: "always"; localeDetection: false
isRtl(locale): boolean; dirFor(locale): "rtl"|"ltr"
// messages/<locale>.json — namespaced keys: nav, hero, controls, metrics, chart,
//   footer, seo. English is the fallback; missing keys fall back to en.
// Pages live under app/[locale]/**; params: { locale: string }.
// Selection state (independent): { locale, country, currency } — currency default USD.
// SEO helpers emit hreflang alternates for every locale + x-default (/en) +
//   self-referencing canonical; sitemap includes per-locale alternates.
```

## Python pipeline output — Data Engineering
Writes files exactly per `docs/DATA_SCHEMA.md`. Provides `scripts/validate.py`
returning non-zero on any schema violation (used by CI).
