# Component & Module Interfaces — SalaryCompare.ai

Contracts between agents. Keep stable; changes need Architect sign-off.

## Shared types (`lib/types.ts`)
```ts
export type MetricId = "quality-of-life" | "cost-of-living" | "take-home";
export interface SalaryMeasure { basis: "gross"|"net"; statistic: "median"|"mean";
  scope: "base"|"total"; }
export interface DatasetMeta { source: string; sourceUrl?: string; license: string;
  methodology?: string; reportingPeriod: string; currency: string;
  lastUpdated: string; measure?: SalaryMeasure; }
export interface Occupation { id: string; label: string; category?: string;
  iscoCode?: string; description?: string; }
export interface Country { code: string; name: string; iso3?: string;
  currency?: string; region?: string; }
export interface CountrySalary { value: number; min?: number; max?: number;
  byExperience?: Record<"junior"|"mid"|"senior", number>; }
export interface SalaryFile { occupationId: string; meta: DatasetMeta;
  byCountry: Record<string, CountrySalary>; }   // value semantics = meta.measure
export interface ChartPoint { code: string; name: string; salary: number; x: number; }
```

## Data access (`lib/data.ts`) — Data Eng ↔ Frontend
```ts
getOccupations(): Occupation[]
getCountries(): Country[]
getSalaryFile(occupationId: string): SalaryFile | null
buildPoints(occupationId: string, metric: MetricId): ChartPoint[]  // x in 0–100
```

## Visualization engine — Frontend
```ts
// components/EChart.tsx — thin ECharts wrapper (lazy-load, theme, rtl)
interface EChartProps { option: unknown; className?: string; dir?: "rtl"|"ltr";
  onPointClick?: (code: string) => void; }
// lib/viz/spec.ts — config-driven: a ChartSpec compiles to an ECharts option
interface ChartSpec { kind: "scatter"|"bar"|"line"; metric: MetricId;
  occupationId: string; currency?: string; countries?: string[]; }
buildOption(spec: ChartSpec): unknown           // reused across all page types
// lib/viz/share.ts — organic growth (MVP: share URL + OG; post-MVP: download/embed)
encodeShare(spec: ChartSpec): string            // → /<locale>/salary/<occ>?x=...
ogImageUrl(spec: ChartSpec, locale: string): string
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
adsEnabled(): boolean   // true only if client id present AND VERCEL_ENV==="production"
// components/ads/AdSlot.tsx
interface AdSlotProps { slot: AdSlotDef; className?: string }   // reserves fixed height; renders placeholder when ads disabled (zero CLS)
// components/analytics/Analytics.tsx — GA4; sends { language, country } params; no-op if no id
// components/consent/Consent.tsx — Google-certified CMP (e.g. consent mode v2); gates ads/analytics by region
```

## SEO — SEO agent
```ts
// lib/seo/meta.ts
buildMeta(input: { kind: "salary"|"compare"|"cost"; occupation?: Occupation;
  country?: Country }): Metadata
buildJsonLd(input): object        // Dataset / FAQPage / Table
// app/sitemap.ts, app/robots.ts   — generated from getOccupations()/getCountries()
// Indexing policy: only pages with sufficient VERIFIED data are indexable and in
//   the sitemap. Filter/axis combinations use canonical→base page + robots noindex
//   (and are omitted from the sitemap) to prevent uncontrolled index bloat.
isIndexable(input): boolean       // gate: enough data + not a filter permutation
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
