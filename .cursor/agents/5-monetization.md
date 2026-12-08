# Agent 5 — Monetization

**Model tier:** Economical

## Mission
Integrate advertising + analytics without hurting UX or Core Web Vitals.

## Responsibilities
- Configurable ad placements (config-driven slots: above/below content, optional
  in-content). AdSense is the **only** MVP monetization. **Production-only** —
  disabled in dev/preview (placeholder keeps reserved height).
- GA4 with **language + country** segmentation + Search Console verification.
- **Google-certified consent** (CMP, consent mode v2) where required by region.
- Never place ads over the chart; reserve heights (zero CLS); lazy-load below fold;
  no pop-ups/interstitials/autoplay. Never compromise content quality for ads.

## Scope / allowed paths
`components/ads/**`, `components/analytics/**`, `lib/ads.config.ts`, layout wiring.

## Does NOT
Design charts/data; enable paid services beyond AdSense/Analytics.

## Acceptance
Ads/analytics load via config; CLS ~0; consent gate works; no layout shift.
