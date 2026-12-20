import type { Metadata } from "next";
import Link from "next/link";
import ContentShell from "@/components/ContentShell";
import Sources from "@/components/Sources";
import { COUNTRIES, OCCUPATIONS } from "@/lib/data";
import { abs, breadcrumbLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Methodology & Data Sources — How Salaries Are Estimated",
  description:
    "How SalaryCompare.ai models cross-country salaries using US BLS OEWS, World Bank GNI PPP, ILOSTAT occupation-group earnings, and UNDP HDI.",
  alternates: { canonical: "/methodology" },
  openGraph: {
    title: "Methodology & Data Sources — SalaryCompare.ai",
    description:
      "Transparent breakdown of our public data sources, cross-country salary model, cost-of-living adjustments, and known limitations.",
    url: "/methodology",
  },
};

export default function MethodologyPage() {
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/methodology", label: "Methodology" },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbLd(crumbs),
      {
        "@type": "WebPage",
        url: abs("/methodology"),
        name: "Methodology & Data Sources",
      },
    ],
  };

  return (
    <ContentShell crumbs={crumbs} jsonLd={jsonLd}>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Methodology &amp; Data Sources
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted">
        SalaryCompare.ai provides directional, cross-country salary comparisons
        for {OCCUPATIONS.length} professions across {COUNTRIES.length} countries.
        Figures are modelled from open, authoritative statistical agencies—never
        scraped from unverified user submissions.
      </p>

      <div className="mt-6 space-y-6 text-sm leading-relaxed text-text-muted">
        <section>
          <h2 className="text-lg font-bold text-text">1. How the salary model works</h2>
          <p className="mt-2">
            No single international agency publishes harmonized, up-to-date
            annual salaries for 100+ specific occupations across 130+ countries.
            To bridge that gap transparently, our pipeline combines three
            official statistical layers:
          </p>
          <ol className="mt-3 list-decimal space-y-2 ps-5">
            <li>
              <strong className="text-text">Occupational baseline (US BLS OEWS):</strong>{" "}
              We anchor each profession to its official annual median wage and
              10th–90th percentile distribution from the US Bureau of Labor
              Statistics Occupational Employment and Wage Statistics program.
            </li>
            <li>
              <strong className="text-text">National income scaling (World Bank):</strong>{" "}
              Each country&apos;s general wage level is scaled using World Bank
              Gross National Income (GNI) per capita, adjusted for purchasing
              power and local price levels.
            </li>
            <li>
              <strong className="text-text">Occupation-group tilt (ILOSTAT ISCO-08):</strong>{" "}
              Because wage gaps between managers, professionals, technicians,
              and trades differ by economy, we apply ILOSTAT median earnings
              ratios by ISCO-08 major occupation group where available. For
              countries where ILOSTAT occupation-group data is unavailable, the
              model falls back to the US occupational pay structure (a neutral
              tilt of 1).
            </li>
          </ol>
        </section>

        <section>
          <h2 className="text-lg font-bold text-text">
            2. Cost of living &amp; quality of life context
          </h2>
          <p className="mt-2">
            Nominal salaries alone rarely tell the full story. Alongside annual
            gross estimates, each country includes:
          </p>
          <ul className="mt-2 list-disc space-y-1.5 ps-5">
            <li>
              <strong className="text-text">Cost-of-living index:</strong>{" "}
              Derived from World Bank PPP price-level ratios, allowing you to
              compare real local purchasing power alongside headline USD pay.
            </li>
            <li>
              <strong className="text-text">Quality-of-life score:</strong>{" "}
              Based on the UNDP Human Development Index (HDI), scaled 0–100,
              combining life expectancy, education, and standard of living.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-text">3. Authoritative public sources</h2>
          <Sources />
        </section>

        <section>
          <h2 className="text-lg font-bold text-text">
            4. Known limitations &amp; how to use these numbers
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 ps-5">
            <li>
              <strong className="text-text">Modelled estimates, not job offers:</strong>{" "}
              Real compensation varies by city, company size, equity/bonus
              structure, years of experience, and negotiation.
            </li>
            <li>
              <strong className="text-text">Gross before tax:</strong>{" "}
              Figures represent pre-tax annual equivalents. Effective income tax
              and social contributions differ substantially across countries.
            </li>
            <li>
              <strong className="text-text">Coverage &amp; fallbacks:</strong>{" "}
              Countries lacking core World Bank or UNDP indicators are omitted.
              Where ILOSTAT occupation-group data is missing for an included
              country, the US occupational structure is used as the fallback.
            </li>
          </ul>
        </section>

        <section className="rounded-xl border border-border bg-surface/30 p-5">
          <h2 className="text-base font-bold text-text">Further reading</h2>
          <p className="mt-1.5">
            Explore our{" "}
            <Link href="/guides" className="text-accent hover:underline">
              Salary Guides
            </Link>{" "}
            for practical walkthroughs on PPP adjustments, percentiles, and
            evaluating international job offers, or return to the{" "}
            <Link href="/" className="text-accent hover:underline">
              interactive salary explorer
            </Link>
            .
          </p>
        </section>
      </div>
    </ContentShell>
  );
}
