import type { Metadata } from "next";
import Link from "next/link";
import ContentShell from "@/components/ContentShell";
import { Flag } from "@/components/ContentPieces";
import { COUNTRIES, OCCUPATIONS, REGIONS, countriesIn } from "@/lib/data";
import { abs, breadcrumbLd } from "@/lib/seo";

const REGION_LABEL: Record<string, string> = {
  europe: "Europe",
  americas: "Americas",
  asia: "Asia",
  "middle-east": "Middle East",
  africa: "Africa",
  oceania: "Oceania",
};

export const metadata: Metadata = {
  title: `Salaries in ${COUNTRIES.length} countries`,
  description: `Explore salaries, cost of living and quality of life across ${COUNTRIES.length} countries, for ${OCCUPATIONS.length} professions.`,
  alternates: { canonical: "/countries" },
  openGraph: {
    title: `Salaries in ${COUNTRIES.length} countries`,
    description: `Cost of living, quality of life and pay across ${COUNTRIES.length} countries.`,
    url: "/countries",
  },
};

export default function CountriesIndex() {
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/countries", label: "Countries" },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbLd(crumbs),
      {
        "@type": "CollectionPage",
        name: "Countries",
        url: abs("/countries"),
        description: `Salaries and cost of living across ${COUNTRIES.length} countries.`,
      },
    ],
  };

  return (
    <ContentShell crumbs={crumbs} jsonLd={jsonLd}>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Salaries by country
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted">
        Pick a country to see what {OCCUPATIONS.length} professions earn there,
        alongside its cost of living and quality-of-life score.
      </p>

      <div className="mt-8 space-y-8">
        {REGIONS.map((region) => {
          const list = [...countriesIn(region)].sort((a, b) =>
            a.name.localeCompare(b.name),
          );
          if (!list.length) return null;
          return (
            <section key={region}>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-accent">
                {REGION_LABEL[region]}
              </h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {list.map((c) => (
                  <li key={c.code}>
                    <Link
                      href={`/countries/${c.code.toLowerCase()}`}
                      className="lift flex items-center gap-2.5 rounded-xl border border-border bg-surface/50 px-4 py-2.5 transition-colors hover:border-accent/50"
                    >
                      <Flag code={c.code} size={22} />
                      <span className="text-sm font-medium text-text">{c.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </ContentShell>
  );
}
