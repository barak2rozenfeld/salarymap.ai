# PRD — SalaryCompare.ai

## 1. Summary
A free, global, ad-supported information site that visualizes and compares salary
data by **profession, industry, country, and experience**, always in context of
**cost of living** and **quality of life**. Traffic comes from SEO + social; money
comes from Google AdSense.

## 2. Goals
- Make salary data instantly understandable via interactive charts.
- Rank for thousands of long-tail salary queries (programmatic SEO).
- Operate near-zero marginal cost, highly automated, minimal maintenance.

## 3. Non-goals
No accounts, auth, subscriptions, job board, chatbot, mobile app, payments, or
database. No paid APIs. AI is an internal data tool, not a user feature.

## 4. Personas
- **Relocation considerer** — "where is my job best paid / best to live?"
- **Job seeker / student** — benchmark expected pay.
- **Curious / journalist** — shareable comparisons.
Primary device: **mobile**. Primary language: **English**.

## 5. Functional requirements
- FR1 Explore salary by profession (hero: salary vs quality of life).
- FR2 Explore by country, industry, years of experience.
- FR3 Compare two professions; compare salary vs cost of living / quality of life.
- FR4 Interactive chart: hover/tap tooltip, animated transitions, quadrants.
- FR5 Two selectors (occupation + "compare by" metric) + quick-pick chips.
- FR6 Each profession/country/comparison = its own indexable page (unique URL).
- FR7 Text summary + data table + sources + last-updated on every page.
- FR8 Configurable ad slots above/below content; GA4; consent.
- FR9 **Multilingual**: language subdirectories (`/en/`, `/he/`, …), next-intl,
  English default, RTL+LTR, 30+ languages via config + translation file. Each
  localized page is its own indexable URL with hreflang + x-default + canonical.
- FR10 Language, country, and currency are **independent** selections (not derived
  from each other). Spec: `docs/I18N.md`.

## 6. Data requirements
Occupations, countries, salaries (median/range/by experience), cost-of-living &
quality-of-life indices, FX rates. Sources must permit commercial use + AdSense.
Until real sources land, pages are labeled **"Illustrative data"**.

## 7. MVP scope
- Hero page(s): `/salary/<occupation>` with scatter (salary vs quality of life),
  "compare by" = quality of life / cost of living / real spending power.
- ~6 occupations × ~10 countries, illustrative data in JSON.
- Charts in **ECharts**. Mobile-first dark theme. Ad slots (placeholder) + GA4 stub.
- Sitemap + metadata + JSON-LD for the generated pages.

## 8. Success metrics
North star: **monthly pageviews**. Supporting: indexed pages, avg. time on page,
share rate, RPM, Core Web Vitals pass rate.

## 9. Release criteria (MVP)
See `TASKS.md` → "MVP Release Criteria".
