# Third-Party Software Notices

Date: 2026-12-09. Generated from `package-lock.json` via `scripts/gen_sbom.mjs`.
Full machine-readable inventory: `data/sbom.json` (132 components incl. transitive).

License strings are taken from each package's own manifest as captured in the
lockfile. This file satisfies notice/attribution obligations for bundled and
build-time dependencies.

## Direct dependencies
| Package | Version (range) | License |
|---------|-----------------|---------|
| next | ^16.5.1 | MIT |
| react | 19.0.0 | MIT |
| react-dom | 19.0.0 | MIT |
| d3-scale | ^4.0.2 | ISC |
| framer-motion | ^11.11.17 | MIT |
| tailwindcss (dev) | ^4.0.0 | MIT |
| @tailwindcss/postcss (dev) | ^4.0.0 | MIT |
| typescript (dev) | ^5 | Apache-2.0 |
| flag-icons (dev) | ^7.7.0 | MIT |
| @types/node, @types/react, @types/react-dom, @types/d3-scale (dev) | — | MIT (DefinitelyTyped) |

## Vendored assets (self-hosted)
- **flag-icons** by lipis — **MIT**. The country-flag SVGs under `public/flags/`
  are copied verbatim from this package by `scripts/gen_flags.mjs`. MIT notice:
  *Copyright (c) 2013 Panayiotis Lipiridis. Permission is hereby granted, free of
  charge, … THE SOFTWARE IS PROVIDED "AS IS".* Full text:
  https://github.com/lipis/flag-icons/blob/main/LICENSE

## License distribution (all 132 components, incl. transitive)
- MIT: 74
- Apache-2.0: 17
- MPL-2.0: 12  *(see note — build/dev only)*
- LGPL-3.0-or-later: 10 (+3 combined, +1 combined)  *(see note — native image lib)*
- ISC: 10
- 0BSD: 2
- CC-BY-4.0: 1 (`caniuse-lite`, dev data)
- BSD-3-Clause: 1
- BlueOak-1.0.0: 1

**No GPL, AGPL, or SSPL present** — no license requires releasing the
application's source.

## Reciprocal / copyleft notes
- **LGPL-3.0-or-later — `@img/sharp-libvips-*`** (native image library used by
  Next.js image/OG). Used unmodified as a dynamically linked library. LGPL
  obligations (no modification of the library, allow relinking, provide this
  notice) are satisfied by standard usage. No obligation to open-source our code.
- **MPL-2.0 — `lightningcss*`** (Tailwind v4 build tooling). **Dev/build-time
  only**, not shipped in the client bundle. File-level copyleft; no obligation on
  our proprietary source. Source for MPL files is available from the upstream
  project.
- **CC-BY-4.0 — `caniuse-lite`** (browserslist data, dev). Attribution: © caniuse
  contributors, CC BY 4.0.

## Fonts & assets
See `docs/compliance/ASSET_LICENSES.md`.

## Maintenance
`scripts/gen_sbom.mjs` regenerates `data/sbom.json`; CI (`compliance.yml`) fails if
the committed SBOM is stale, and flags any newly introduced copyleft license.
