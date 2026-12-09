import type { Metadata } from "next";
import Link from "next/link";
import Money from "@/components/Money";
import ContentShell from "@/components/ContentShell";
import {
  COUNTRIES,
  OCCUPATIONS,
  occupationsByCategory,
  salaryFor,
  lowerLabel,
} from "@/lib/data";
import { abs, breadcrumbLd } from "@/lib/seo";

const US = COUNTRIES.find((c) => c.code === "US")!;

export const metadata: Metadata = {
  title: `Salaries for ${OCCUPATIONS.length} professions worldwide`,
  description: `Browse salary comparisons for ${OCCUPATIONS.length} professions across ${COUNTRIES.length} countries — from software engineers to dance instructors — with cost-of-living context.`,
  alternates: { canonical: "/professions" },
  openGraph: {
    title: `Salaries for ${OCCUPATIONS.length} professions worldwide`,
    description: `Compare pay for ${OCCUPATIONS.length} professions across ${COUNTRIES.length} countries.`,
    url: "/professions",
  },
};

export default function ProfessionsIndex() {
  const groups = occupationsByCategory();
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/professions", label: "Professions" },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbLd(crumbs),
      {
        "@type": "CollectionPage",
        name: "Professions",
        url: abs("/professions"),
        description: `Salary comparisons for ${OCCUPATIONS.length} professions across ${COUNTRIES.length} countries.`,
      },
    ],
  };

  return (
    <ContentShell crumbs={crumbs} jsonLd={jsonLd}>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Salaries by profession
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted">
        Explore how much {OCCUPATIONS.length} professions earn across{" "}
        {COUNTRIES.length} countries, adjusted for cost of living and quality of
        life. Figures shown are US medians (BLS); open any profession to compare
        worldwide.
      </p>

      <div className="mt-8 space-y-8">
        {groups.map((g) => (
          <section key={g.category}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-accent">
              {g.category}
            </h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {g.items.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/professions/${o.id}`}
                    className="lift flex items-center justify-between rounded-xl border border-border bg-surface/50 px-4 py-2.5 transition-colors hover:border-accent/50"
                  >
                    <span className="text-sm font-medium text-text">{o.label}</span>
                    <span className="text-xs tabular text-text-muted">
                      <Money usd={salaryFor(o.id, US)} period="year" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="mt-10 text-xs text-text-muted">
        Prices shown are gross annual US medians. Want it the other way round?{" "}
        <Link href="/countries" className="text-accent hover:underline">
          Browse by country
        </Link>
        .
      </p>
    </ContentShell>
  );
}
