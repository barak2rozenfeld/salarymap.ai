# Asset Licenses (fonts, images, icons)

Date: 2026-12-09 · Not legal advice.

## Fonts
- **Inter** — loaded via `next/font/google` (`app/layout.tsx`), which **self-hosts**
  the font files at build time (no runtime request to Google Fonts; no IP leak).
- License: **SIL Open Font License 1.1** (Inter is published under OFL-1.1).
  Permits commercial use, embedding, and web use. Keep the OFL notice available.

## Flag images
- Source: **flag-icons** by lipis — **MIT license**
  (https://github.com/lipis/flag-icons/blob/main/LICENSE).
- **Self-hosted**: the SVGs we use are vendored into `public/flags/` by
  `scripts/gen_flags.mjs` (deterministic, from the `flag-icons` dev dependency).
  Served from our own origin, so there is **no runtime third-party request** and
  **no visitor IP/UA leak** (closes R7/R20).
- MIT requires the license/copyright notice be retained — see
  `docs/compliance/THIRD_PARTY_NOTICES.md`.
- `<img>` elements use empty/`aria-hidden` alt because the country name is adjacent
  as text (decorative), consistent with WCAG.

## Icons & logo
- All UI icons are **inline SVG authored in-project** (chevrons, chart glyphs,
  etc.) — original work, no third-party icon library bundled.
- `public/favicon.svg` — original hand-authored chart/trend motif (verified).
- Logo is a text wordmark "SalaryCompare<span>.ai</span>" — no third-party asset.

## Open Graph image
- Generated server-side via Next.js (`next/og`, backed by `sharp`/libvips —
  LGPL-3.0, see `THIRD_PARTY_NOTICES.md`). No third-party image embedded.

## Summary
No proprietary or paid third-party image/icon/font asset is embedded. The only
third-party asset dependency at runtime has been removed (flags are now
self-hosted). Self-hosting flags makes the asset layer fully
first-party.
