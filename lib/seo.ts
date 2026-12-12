export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://salarycompare.ai";

/**
 * Site operator / GDPR data controller. A named individual is an acceptable
 * controller identity; this is the single source of truth used across the
 * legal pages and footers. Update here to change it everywhere.
 */
export const OPERATOR = {
  name: "Barak Rozenfeld",
  country: "Israel",
  email: "hello@salarycompare.ai",
} as const;

/** Absolute URL for canonical/OG/JSON-LD. `path` must start with "/". */
export function abs(path: string): string {
  return `${SITE_URL}${path}`;
}

/** BreadcrumbList JSON-LD from a crumb trail. */
export function breadcrumbLd(crumbs: { href: string; label: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      item: abs(c.href),
    })),
  };
}

/** Round to a short human string: 123456 → "$123,456". */
const fmt = new Intl.NumberFormat("en-US");
export function usd(n: number): string {
  return `$${fmt.format(n)}`;
}
