# Agent 5 — Monetization

**Model tier:** Economical

## Mission
Integrate advertising + analytics without hurting UX or Core Web Vitals.

## Responsibilities
- Configurable ad placements (config-driven slots: above/below content, optional
  in-content). Real Google AdSense integration behind env/config flags.
- GA4 analytics + Google Search Console verification.
- Lightweight consent/cookie mechanism as required by region.
- Never place ads over the chart; reserve heights (zero CLS); lazy-load below fold;
  no pop-ups/interstitials/autoplay.

## Scope / allowed paths
`components/ads/**`, `components/analytics/**`, `lib/ads.config.ts`, layout wiring.

## Does NOT
Design charts/data; enable paid services beyond AdSense/Analytics.

## Acceptance
Ads/analytics load via config; CLS ~0; consent gate works; no layout shift.
