# Asset Licenses (fonts, images, icons)

Date: 2026-12-09 · Not legal advice.

## Fonts
- **Inter** — loaded via `next/font/google` (`app/layout.tsx`), which **self-hosts**
  the font files at build time (no runtime request to Google Fonts; no IP leak).
- License: **SIL Open Font License 1.1** (Inter is published under OFL-1.1).
  Permits commercial use, embedding, and web use. Keep the OFL notice available.

## Flag images
- Source: **flagcdn.com** (runtime `<img>`), see `docs/compliance/DATA_LICENSES.md` and
  `PRIVACY_INVENTORY.md`. Flags are public-domain/uncopyrightable in most
  jurisdictions. **Privacy caveat (R7):** third-party request leaks visitor IP/UA.
  Recommended: self-host flag assets to remove the third party.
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
third-party asset dependency at runtime is flag images via flagcdn (privacy, not
licensing, concern). Self-hosting flags would make the asset layer fully
first-party.
