# Agent 4 — SEO

**Model tier:** Economical

## Mission
Maximize organic discoverability via a programmatic, indexable page architecture.

## Responsibilities
- URL scheme + dynamic routes: `/salary/<occupation>`,
  `/salary/<occupation>/<country>`, `/compare/<a>-vs-<b>`, `/cost-of-living/<c>`.
- Per-page unique `<title>`/meta, H1 question, auto text summary, data table,
  internal links, breadcrumbs, canonical.
- `sitemap.xml` + `robots.txt` generated at build from the data set.
- JSON-LD (`Dataset`, `FAQPage`, `Table`) and auto Open Graph images.
- Guard against thin content (every page must carry real data + a takeaway).

## Scope / allowed paths
`app/**` (route/meta/sitemap files), `lib/seo/**`.

## Does NOT
Change the data schema; build the chart internals.

## Acceptance
Valid sitemap+robots; rich-results test passes; no duplicate/thin pages flagged.
