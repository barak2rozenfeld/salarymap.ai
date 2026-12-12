import type { Metadata } from "next";
import Link from "next/link";
import ContentShell from "@/components/ContentShell";
import { COUNTRIES, OCCUPATIONS, DATASET_META } from "@/lib/data";
import { abs, breadcrumbLd, OPERATOR } from "@/lib/seo";

export const metadata: Metadata = {
  title: "About SalaryCompare.ai",
  description:
    "What SalaryCompare.ai is, how the salary estimates are built from public World Bank, UNDP and US BLS data, and how to read them.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbLd(crumbs),
      { "@type": "AboutPage", url: abs("/about"), name: "About SalaryCompare.ai" },
    ],
  };

  return (
    <ContentShell crumbs={crumbs} jsonLd={jsonLd}>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        About SalaryCompare.ai
      </h1>

      <div className="mt-4 space-y-4 text-sm leading-relaxed text-text-muted">
        <p>
          <strong className="text-text">SalaryCompare.ai</strong> is a free, global
          tool that visualises and compares salaries across{" "}
          {OCCUPATIONS.length} professions and {COUNTRIES.length} countries — in
          the context of cost of living and quality of life. Our goal is to make
          global pay easy to understand at a glance, for anyone, anywhere. The Site is
          operated by <strong className="text-text">{OPERATOR.name}</strong> ({OPERATOR.country}).
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">How the numbers are built</h2>
        <p>
          Figures are <strong className="text-text">modelled estimates</strong>,
          not individual job offers. We start from official US occupational wage
          medians and scale them per country using national income levels, then
          layer in cost-of-living and quality-of-life indices. In short:
        </p>
        <p className="rounded-xl border border-border bg-surface/50 px-4 py-3 font-mono text-xs text-text">
          {DATASET_META.methodology}
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Our data sources</h2>
        <ul className="list-disc space-y-1 ps-5">
          {DATASET_META.sources.map((s) => (
            <li key={s.id}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                {s.name}
              </a>{" "}
              <span className="text-text-muted/70">— {s.license}</span>
            </li>
          ))}
        </ul>

        <h2 className="pt-2 text-lg font-bold text-text">How to read the estimates</h2>
        <p>
          Treat the numbers as directional comparisons between places and
          professions, not as a guaranteed paycheck. Real pay depends on
          experience, employer, city and negotiation. We never fabricate data —
          where a reliable figure is missing, the country is simply left out.
        </p>
        <p>
          Any summary &quot;average&quot; shown is an{" "}
          <strong className="text-text">unweighted mean</strong> across the countries
          currently in view — each country counts equally, regardless of population —
          and is rounded, so treat it as indicative rather than exact. The model
          starts from the US median wage for each role (US BLS OEWS), scales it by
          each country&apos;s economics (World Bank GNI per capita, PPP), and then
          adjusts the gap between occupation groups within each country using
          ILOSTAT median earnings by occupation (ISCO-08). Where available, we also
          show an estimated pay range (10th–90th percentile) whose shape is derived
          from US BLS occupational percentiles and scaled to the local median —
          illustrative of typical within-role variation, not locally measured.
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">How we stay free</h2>
        <p>
          SalaryCompare.ai is free to use and is intended to be supported by advertising
          in future (not currently active). We don&apos;t sell your data,
          require an account, or hide data behind a paywall. See our{" "}
          <Link href="/privacy" className="text-accent hover:underline">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/cookies" className="text-accent hover:underline">
            Cookie Policy
          </Link>
          .
        </p>

        <p>
          Questions or corrections?{" "}
          <Link href="/contact" className="text-accent hover:underline">
            Get in touch
          </Link>
          .
        </p>
      </div>
    </ContentShell>
  );
}
