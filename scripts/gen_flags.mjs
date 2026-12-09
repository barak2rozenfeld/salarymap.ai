// Vendors the country flags we use into public/flags/ so no visitor IP ever
// reaches a third-party flag CDN (privacy). Source: flag-icons (MIT), 4x3.
// Deterministic + idempotent: run `node scripts/gen_flags.mjs` after changing
// the country list. Any missing code is reported and fails the run.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "node_modules", "flag-icons", "flags", "4x3");
const OUT = join(ROOT, "public", "flags");

const dataset = JSON.parse(readFileSync(join(ROOT, "data", "dataset.json"), "utf8"));
const codes = [...new Set((dataset.countries ?? []).map((c) => String(c.code).toLowerCase()))].sort();

mkdirSync(OUT, { recursive: true });
const available = new Set(readdirSync(SRC).map((f) => f.replace(/\.svg$/, "")));

const missing = [];
let written = 0;
for (const code of codes) {
  if (!available.has(code)) {
    missing.push(code);
    continue;
  }
  const svg = readFileSync(join(SRC, `${code}.svg`), "utf8");
  writeFileSync(join(OUT, `${code}.svg`), svg);
  written += 1;
}

console.log(`gen_flags: wrote ${written} flags to public/flags for ${codes.length} countries`);
if (missing.length) {
  console.error(`gen_flags: MISSING flags for: ${missing.join(", ")}`);
  process.exit(1);
}
