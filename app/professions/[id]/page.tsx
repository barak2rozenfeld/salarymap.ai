import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContentShell from "@/components/ContentShell";
import SalaryExplorer from "@/components/SalaryExplorer";
import { Flag, StatCards } from "@/components/ContentPieces";
import Money from "@/components/Money";
import {
  OCCUPATIONS,
  COUNTRIES,
  buildTable,
  keyStats,
  lowerLabel,
  indefiniteArticle,
} from "@/lib/data";
import { abs, breadcrumbLd, usd } from "@/lib/seo";

type Params = { id: string };

export function generateStaticParams(): Params[] {
  return OCCUPATIONS.map((o) => ({ id: o.id }));
}

function get(id: string) {
  return OCCUPATIONS.find((o) => o.id === id);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const occ = get(id);
  if (!occ) return {};
  const title = `${occ.label} salary by country`;
  const description = `How much does ${indefiniteArticle(occ.label)} ${lowerLabel(
    occ.label,
  )} earn? Compare ${occ.label.toLowerCase()} salaries across ${COUNTRIES.length} countries, adjusted for cost of living.`;
  return {
    title,
    description,
    alternates: { canonical: `/professions/${id}` },
    openGraph: { title, description, url: `/professions/${id}` },
  };
}

export default async function ProfessionPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id } = await params;
  const occ = get(id);
  if (!occ) notFound();

  const rows = buildTable(id);
  const stats = keyStats(rows)!;
  const low = lowerLabel(occ.label);
  const article = indefiniteArticle(occ.label);

  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/professions", label: "Professions" },
    { href: `/professions/${id}`, label: occ.label },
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
            name: `How much does ${article} ${low} earn?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `A ${low} earns the most in ${stats.highest.name} (${usd(
                stats.highest.gross,
              )}/year) and the least in ${stats.lowest.name} (${usd(
                stats.lowest.gross,
              )}). The global average across ${rows.length} countries is ${usd(
                stats.average,
              )}.`,
            },
          },
          {
            "@type": "Question",
            name: `Where is the best value for ${article} ${low}?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `Adjusted for cost of living, ${stats.bestValue.name} offers the strongest real spending power for ${low}s (${usd(
                stats.bestValue.adjusted,
              )} equivalent).`,
            },
          },
        ],
      },
      { "@type": "WebPage", url: abs(`/professions/${id}`), name: `${occ.label} salary by country` },
    ],
  };

  return (
    <ContentShell crumbs={crumbs} jsonLd={jsonLd}>
      <p className="text-xs font-semibold uppercase tracking-wide text-accent">
        {occ.category}
      </p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
        How much does {article} {low} earn around the world?
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted">
        {occ.label}s earn the most in{" "}
        <strong className="text-text">{stats.highest.name}</strong> at{" "}
        <strong className="text-text">{usd(stats.highest.gross)}</strong> a year,
        and the least in {stats.lowest.name} ({usd(stats.lowest.gross)}). The
        average across {rows.length} countries is {usd(stats.average)}. Once cost
        of living is factored in, the best real value is in{" "}
        <strong className="text-text">{stats.bestValue.name}</strong>. Figures are
        modelled estimates from World Bank, UNDP and US BLS data.
      </p>

      <div className="mt-6">
        <StatCards
          stats={[
            { label: "Highest pay", value: <Money usd={stats.highest.gross} period="year" />, sub: stats.highest.name, highlight: true },
            { label: "Global average", value: <Money usd={stats.average} period="year" />, sub: `${rows.length} countries` },
            { label: "Best value", value: usd(stats.bestValue.adjusted), sub: stats.bestValue.name },
            { label: "Lowest pay", value: <Money usd={stats.lowest.gross} period="year" />, sub: stats.lowest.name },
          ]}
        />
      </div>

      <section className="mt-10">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-accent">
          Explore on the map
        </p>
        <SalaryExplorer initialOccId={id} embedded />
      </section>

      <h2 className="mt-10 mb-3 text-lg font-bold tracking-tight">
        {occ.label} salary in every country
      </h2>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-start text-xs uppercase tracking-wide text-text-muted">
              <th className="px-3 py-2.5 text-start font-semibold">#</th>
              <th className="px-3 py-2.5 text-start font-semibold">Country</th>
              <th className="px-3 py-2.5 text-end font-semibold">Gross / year</th>
              <th className="px-3 py-2.5 text-end font-semibold">Monthly</th>
              <th className="px-3 py-2.5 text-end font-semibold">Adj. value</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.code} className="border-b border-border/50 last:border-0 hover:bg-surface/40">
                <td className="px-3 py-2 tabular text-text-muted">{i + 1}</td>
                <td className="px-3 py-2">
                  <Link
                    href={`/salary/${id}/${r.code.toLowerCase()}`}
                    className="flex items-center gap-2.5 font-medium text-text hover:text-accent"
                  >
                    <Flag code={r.code} size={22} />
                    {r.name}
                  </Link>
                </td>
                <td className="px-3 py-2 text-end tabular font-semibold text-text"><Money usd={r.gross} period="year" /></td>
                <td className="px-3 py-2 text-end tabular text-text-muted"><Money usd={r.gross} period="month" /></td>
                <td className="px-3 py-2 text-end tabular text-text-muted">{usd(r.adjusted)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-3 px-1 text-xs leading-relaxed text-text-muted">
        <strong className="text-text-muted">Adj. value</strong> = salary rebased
        to a neutral cost-of-living index (60), i.e. real spending power. Estimates
        only — not individual offers.
      </p>

      <p className="mt-8 text-sm text-text-muted">
        Compare another role on the{" "}
        <Link href="/professions" className="text-accent hover:underline">
          professions index
        </Link>{" "}
        or explore a single market via{" "}
        <Link href="/countries" className="text-accent hover:underline">
          countries
        </Link>
        .
      </p>
    </ContentShell>
  );
}
