import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContentShell from "@/components/ContentShell";
import SalaryExplorer from "@/components/SalaryExplorer";
import { Flag, StatCards } from "@/components/ContentPieces";
import Money from "@/components/Money";
import { COUNTRIES, OCCUPATIONS, salaryFor, type Country } from "@/lib/data";
import { abs, breadcrumbLd, usd } from "@/lib/seo";

type Params = { code: string };

// A handful of high-interest roles surfaced as a "most common" shortcut.
const POPULAR_IDS = [
  "software-engineer", "ai-engineer", "data-scientist", "nurse", "physician",
  "teacher", "accountant", "lawyer", "pilot", "electrician", "civil-engineer", "chef",
];
// Stable field order (as the dataset lists them) for grouping the table.
const FIELD_ORDER: string[] = [...new Set(OCCUPATIONS.map((o) => o.category))];

export function generateStaticParams(): Params[] {
  return COUNTRIES.map((c) => ({ code: c.code.toLowerCase() }));
}

function get(code: string): Country | undefined {
  return COUNTRIES.find((c) => c.code.toLowerCase() === code.toLowerCase());
}

/** All professions ranked by pay in this country, high → low. */
function rankProfessions(country: Country) {
  return OCCUPATIONS.map((o) => ({
    id: o.id,
    label: o.label,
    category: o.category,
    salary: salaryFor(o.id, country),
  })).sort((a, b) => b.salary - a.salary);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { code } = await params;
  const c = get(code);
  if (!c) return {};
  const title = `Salaries in ${c.name}`;
  const description = `What ${OCCUPATIONS.length} professions earn in ${c.name}, with cost of living and quality-of-life context. Compare pay across careers.`;
  return {
    title,
    description,
    alternates: { canonical: `/countries/${c.code.toLowerCase()}` },
    openGraph: { title, description, url: `/countries/${c.code.toLowerCase()}` },
  };
}

export default async function CountryPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { code } = await params;
  const c = get(code);
  if (!c) notFound();

  const list = rankProfessions(c);
  const avg = Math.round(list.reduce((s, r) => s + r.salary, 0) / list.length);
  const top = list[0];
  const bottom = list[list.length - 1];
  const slug = c.code.toLowerCase();
  const popular = POPULAR_IDS.map((pid) => list.find((r) => r.id === pid)).filter(
    (r): r is NonNullable<typeof r> => Boolean(r),
  );
  const groups = FIELD_ORDER.map((cat) => ({
    cat,
    rows: list.filter((r) => r.category === cat),
  })).filter((g) => g.rows.length > 0);

  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/countries", label: "Countries" },
    { href: `/countries/${slug}`, label: c.name },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbLd(crumbs),
      { "@type": "WebPage", url: abs(`/countries/${slug}`), name: `Salaries in ${c.name}` },
    ],
  };

  return (
    <ContentShell crumbs={crumbs} jsonLd={jsonLd}>
      <div className="flex items-center gap-3">
        <Flag code={c.code} size={40} />
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Salaries in {c.name}
        </h1>
      </div>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted">
        Across {list.length} professions, pay in {c.name} averages{" "}
        <strong className="text-text">{usd(avg)}</strong> a year. The highest-paid
        role is <strong className="text-text">{top.label}</strong> ({usd(top.salary)}),
        the lowest {bottom.label} ({usd(bottom.salary)}). {c.name} has a
        cost-of-living index of {Math.round(c.costOfLiving)} and a quality-of-life
        score of {Math.round(c.qualityOfLife)} / 100.
      </p>

      <div className="mt-6">
        <StatCards
          stats={[
            { label: "Avg. salary", value: <Money usd={avg} period="year" />, sub: `${list.length} roles`, highlight: true },
            { label: "Top role", value: <Money usd={top.salary} period="year" />, sub: top.label },
            { label: "Cost of living", value: `${Math.round(c.costOfLiving)}`, sub: "index (US = 60)" },
            { label: "Quality of life", value: `${Math.round(c.qualityOfLife)}`, sub: "/ 100 (HDI)" },
          ]}
        />
      </div>

      <section className="mt-10">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-accent">
          Explore on the map
        </p>
        <SalaryExplorer focusCountryCode={c.code} embedded />
      </section>

      {popular.length > 0 && (
        <>
          <h2 className="mt-10 mb-3 text-lg font-bold tracking-tight">
            Most common roles in {c.name}
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {popular.map((r) => (
              <Link
                key={r.id}
                href={`/salary/${r.id}/${slug}`}
                className="rounded-2xl border border-border bg-surface/40 px-3.5 py-3 transition-colors hover:border-accent/60 hover:bg-surface/70"
              >
                <span className="block text-sm font-medium text-text">{r.label}</span>
                <span className="mt-0.5 block tabular text-lg font-bold text-accent">
                  <Money usd={r.salary} period="year" />
                </span>
                <span className="block text-xs text-text-muted">{r.category}</span>
              </Link>
            ))}
          </div>
        </>
      )}

      <h2 className="mt-10 mb-3 text-lg font-bold tracking-tight">
        Pay by profession in {c.name}
      </h2>
      <div className="space-y-6">
        {groups.map((g) => (
          <div key={g.cat}>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold tracking-tight text-text">
              {g.cat}
              <span className="rounded-full border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-text-muted">
                {g.rows.length}
              </span>
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-border">
              <table className="w-full min-w-[420px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase tracking-wide text-text-muted">
                    <th className="px-3 py-2.5 text-start font-semibold">Profession</th>
                    <th className="px-3 py-2.5 text-end font-semibold">Gross / year</th>
                    <th className="px-3 py-2.5 text-end font-semibold">Monthly</th>
                  </tr>
                </thead>
                <tbody>
                  {g.rows.map((r) => (
                    <tr key={r.id} className="border-b border-border/50 last:border-0 hover:bg-surface/40">
                      <td className="px-3 py-2">
                        <Link
                          href={`/salary/${r.id}/${slug}`}
                          className="font-medium text-text hover:text-accent"
                        >
                          {r.label}
                        </Link>
                      </td>
                      <td className="px-3 py-2 text-end tabular font-semibold text-text"><Money usd={r.salary} period="year" /></td>
                      <td className="px-3 py-2 text-end tabular text-text-muted"><Money usd={r.salary} period="month" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-8 text-sm text-text-muted">
        Browse all{" "}
        <Link href="/countries" className="text-accent hover:underline">
          countries
        </Link>{" "}
        or compare a single role across the world on the{" "}
        <Link href="/professions" className="text-accent hover:underline">
          professions index
        </Link>
        .
      </p>
    </ContentShell>
  );
}
