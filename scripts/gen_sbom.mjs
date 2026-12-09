#!/usr/bin/env node
// Deterministic SBOM generator. Reads package-lock.json, emits a minimal
// CycloneDX-style SBOM (data/sbom.json) and a license summary printed to stdout.
// No network. License strings come from each package's own manifest as captured
// in the lockfile; where absent they are marked "UNKNOWN".
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lock = JSON.parse(readFileSync(join(root, "package-lock.json"), "utf8"));

const pkgs = lock.packages || {};
const components = [];
const licenseCount = {};

for (const [path, info] of Object.entries(pkgs)) {
  if (path === "" || !info.version) continue; // skip root
  const name = path.replace(/.*node_modules\//, "");
  const license =
    typeof info.license === "string"
      ? info.license
      : Array.isArray(info.license)
      ? info.license.join(" OR ")
      : info.license?.type || "UNKNOWN";
  components.push({
    type: "library",
    name,
    version: info.version,
    license,
    dev: !!info.dev,
    "bom-ref": `${name}@${info.version}`,
  });
  licenseCount[license] = (licenseCount[license] || 0) + 1;
}

components.sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));

const sbom = {
  bomFormat: "CycloneDX",
  specVersion: "1.5",
  metadata: {
    // Deterministic: no wall-clock timestamp so regeneration is byte-identical
    // and the CI freshness check (git diff) is reproducible across machines.
    component: { type: "application", name: lock.name || "salarycompare", version: lock.version || "0.0.0" },
    tools: [{ name: "gen_sbom.mjs", vendor: "SalaryCompare internal" }],
  },
  components,
};

writeFileSync(join(root, "data", "sbom.json"), JSON.stringify(sbom, null, 2) + "\n");

const total = components.length;
console.log(`SBOM written: ${total} components (incl. transitive).`);
console.log("License distribution:");
for (const [lic, n] of Object.entries(licenseCount).sort((a, b) => b[1] - a[1])) {
  console.log(`  ${String(n).padStart(4)}  ${lic}`);
}
// Flag any copyleft licenses for human review.
const COPYLEFT = /GPL|AGPL|LGPL|MPL|EUPL|CDDL|SSPL|CC-BY-SA/i;
const flagged = components.filter((c) => COPYLEFT.test(c.license));
if (flagged.length) {
  console.log("\nREVIEW — potential copyleft/reciprocal licenses:");
  for (const c of flagged) console.log(`  ${c.name}@${c.version}  ${c.license}${c.dev ? " (dev)" : ""}`);
} else {
  console.log("\nNo copyleft/reciprocal licenses detected in direct or transitive deps.");
}
const unknown = components.filter((c) => c.license === "UNKNOWN");
if (unknown.length) {
  console.log(`\n${unknown.length} component(s) with UNKNOWN license (need manual check):`);
  for (const c of unknown) console.log(`  ${c.name}@${c.version}${c.dev ? " (dev)" : ""}`);
}
