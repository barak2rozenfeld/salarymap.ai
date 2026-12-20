import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Money from "@/components/Money";
import ContentShell from "@/components/ContentShell";
import SalaryDistribution from "@/components/SalaryDistribution";
import { Flag, StatCards } from "@/components/ContentPieces";
import {
  OCCUPATIONS,
  COUNTRIES,
  buildTable,
  keyStats,
  salaryFor,
  salaryDistribution,
  lowerLabel,
  indefiniteArticle,
  type Country,
} from "@/lib/data";
import { abs, breadcrumbLd, usd } from "@/lib/seo";

type Params = { id: string; code: string };

// Prerender the highest-traffic combos at build; the long tail is served via
// ISR on first request (still fully-rendered HTML for crawlers).
const PRERENDER = [
  "us", "gb", "de", "ca", "au", "in", "fr", "nl", "il", "sg", "jp", "ae",
];
export const dynamicParams = true;
export const revalidate = 86400; // 1 day

export function generateStaticParams(): Params[] {
  return OCCUPATIONS.flatMap((o) =>
    PRERENDER.map((code) => ({ id: o.id, code })),
  );
}

function getOcc(id: string) {
  return OCCUPATIONS.find((o) => o.id === id);
}
function getCountry(code: string): Country | undefined {
  return COUNTRIES.find((c) => c.code.toLowerCase() === code.toLowerCase());
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id, code } = await params;
  const occ = getOcc(id);
  const c = getCountry(code);
  if (!occ || !c) return {};
  const salary = salaryFor(id, c);
  const title = `${occ.label} salary in ${c.name}`;
  const description = `${occ.label}s in ${c.name} earn around ${usd(
    salary,
  )} a year (${usd(Math.round(salary / 12 / 100) * 100)}/month). See how that compares worldwide, adjusted for cost of living.`;
  return {
    title,
    description,
    robots: { index: false, follow: true },
    alternates: { canonical: `/salary/${id}/${c.code.toLowerCase()}` },
    openGraph: { title, description, url: `/salary/${id}/${c.code.toLowerCase()}` },
  };
}

export default async function SalaryPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id, code } = await params;
  const occ = getOcc(id);
  const c = getCountry(code);
  if (!occ || !c) notFound();

  const slug = c.code.toLowerCase();
  const rows = buildTable(id);
  const stats = keyStats(rows)!;
  const rank = rows.findIndex((r) => r.code === c.code) + 1;
  const row = rows[rank - 1];
  const us = rows.find((r) => r.code === "US");
  const low = lowerLabel(occ.label);
  const article = indefiniteArticle(occ.label);

  // sibling links
  const otherCountries = rows.filter((r) => r.code !== c.code).slice(0, 6);
  const otherRoles = OCCUPATIONS.filter((o) => o.id !== id)
    .map((o) => ({ id: o.id, label: o.label, salary: salaryFor(o.id, c) }))
    .sort((a, b) => b.salary - a.salary)
    .slice(0, 6);

  const vsAvg = Math.round(((row.gross - stats.average) / stats.average) * 100);
  const dist = salaryDistribution(id, c);

  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/professions", label: "Professions" },
    { href: `/professions/${id}`, label: occ.label },
    { href: `/salary/${id}/${slug}`, label: c.name },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbLd(crumbs),
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: `How much does ${article} ${low} earn in ${c.name}?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `A ${low} in ${c.name} earns an estimated ${usd(
                row.gross,
              )} per year (${usd(row.monthly)} per month), ranking #${rank} of ${rows.length} countries for this role.`,
            },
          },
        ],
      },
      { "@type": "WebPage", url: abs(`/salary/${id}/${slug}`), name: `${occ.label} salary in ${c.name}` },
      ...(dist
        ? [
            {
              "@type": "Occupation",
              name: occ.label,
              occupationLocation: { "@type": "Country", name: c.name },
              estimatedSalary: {
                "@type": "MonetaryAmountDistribution",
                name: `${occ.label} gross annual salary in ${c.name} (estimated)`,
                currency: "USD",
                duration: "P1Y",
                percentile10: dist.p10,
                median: dist.p50,
                percentile90: dist.p90,
              },
            },
          ]
        : []),
    ],
  };

  return (
    <ContentShell crumbs={crumbs} jsonLd={jsonLd}>
      <div className="flex items-center gap-3">
        <Flag code={c.code} size={36} />
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">
          {c.name} · {occ.category}
        </p>
      </div>
      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
        How much does {article} {low} earn in {c.name}?
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted">
        {occ.label}s in {c.name} earn an estimated{" "}
        <strong className="text-text">{usd(row.gross)}</strong> per year —
        about <strong className="text-text">{usd(row.monthly)}</strong> a month.
        That is {vsAvg >= 0 ? `${vsAvg}% above` : `${Math.abs(vsAvg)}% below`} the
        global average of {usd(stats.average)}, ranking{" "}
        <strong className="text-text">#{rank}</strong> of {rows.length} countries.
        Adjusted for {c.name}&apos;s cost of living (index {Math.round(c.costOfLiving)}),
        that is worth about {usd(row.adjusted)} in real spending power.
      </p>

      <div className="mt-6">
        <StatCards
          stats={[
            { label: "Gross / year", value: <Money usd={row.gross} period="year" />, sub: `#${rank} of ${rows.length}`, highlight: true },
            { label: "Per month", value: <Money usd={row.gross} period="month" /> },
            { label: "Real value", value: usd(row.adjusted), sub: "cost-adjusted" },
            { label: "Quality of life", value: `${Math.round(c.qualityOfLife)}`, sub: "/ 100" },
          ]}
        />
      </div>

      {dist && (
        <div className="mt-8">
          <SalaryDistribution dist={dist} caption={`${occ.label} · ${c.name}`} />
        </div>
      )}

      <h2 className="mt-10 mb-3 text-lg font-bold tracking-tight">
        {c.name} vs. the world
      </h2>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[440px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wide text-text-muted">
              <th className="px-3 py-2.5 text-start font-semibold">Benchmark</th>
              <th className="px-3 py-2.5 text-end font-semibold">Gross / year</th>
              <th className="px-3 py-2.5 text-end font-semibold">Real value</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border/50 bg-accent/5">
              <td className="px-3 py-2 font-semibold text-text">{c.name}</td>
              <td className="px-3 py-2 text-end tabular font-semibold text-text"><Money usd={row.gross} period="year" /></td>
              <td className="px-3 py-2 text-end tabular text-text">{usd(row.adjusted)}</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="px-3 py-2 text-text-muted">Global average</td>
              <td className="px-3 py-2 text-end tabular text-text-muted"><Money usd={stats.average} period="year" /></td>
              <td className="px-3 py-2 text-end tabular text-text-muted">—</td>
            </tr>
            {us && (
              <tr className="border-b border-border/50">
                <td className="px-3 py-2 text-text-muted">United States</td>
                <td className="px-3 py-2 text-end tabular text-text-muted"><Money usd={us.gross} period="year" /></td>
                <td className="px-3 py-2 text-end tabular text-text-muted">{usd(us.adjusted)}</td>
              </tr>
            )}
            <tr>
              <td className="px-3 py-2 text-text-muted">Top: {stats.highest.name}</td>
              <td className="px-3 py-2 text-end tabular text-text-muted"><Money usd={stats.highest.gross} period="year" /></td>
              <td className="px-3 py-2 text-end tabular text-text-muted">{usd(stats.highest.adjusted)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-10 grid gap-8 sm:grid-cols-2">
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-accent">
            {occ.label} elsewhere
          </h2>
          <ul className="space-y-1.5">
            {otherCountries.map((r) => (
              <li key={r.code}>
                <Link
                  href={`/salary/${id}/${r.code.toLowerCase()}`}
                  className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-surface/50"
                >
                  <span className="flex items-center gap-2 text-text">
                    <Flag code={r.code} size={18} />
                    {r.name}
                  </span>
                  <span className="tabular text-text-muted"><Money usd={r.gross} period="year" /></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-accent">
            Other roles in {c.name}
          </h2>
          <ul className="space-y-1.5">
            {otherRoles.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/salary/${r.id}/${slug}`}
                  className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-surface/50"
                >
                  <span className="text-text">{r.label}</span>
                  <span className="tabular text-text-muted"><Money usd={r.salary} period="year" /></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <p className="mt-10 text-sm text-text-muted">
        See the full ranking on the{" "}
        <Link href={`/professions/${id}`} className="text-accent hover:underline">
          {occ.label} page
        </Link>{" "}
        or every profession in{" "}
        <Link href={`/countries/${slug}`} className="text-accent hover:underline">
          {c.name}
        </Link>
        .
      </p>
    </ContentShell>
  );
}
