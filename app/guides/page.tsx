import type { Metadata } from "next";
import Link from "next/link";
import ContentShell from "@/components/ContentShell";
import { GUIDES } from "@/lib/guides";
import { abs, breadcrumbLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Salary Guides & Global Pay Research",
  description:
    "In-depth guides on comparing international salaries, purchasing power parity (PPP), cost of living, salary percentiles, and evaluating global job offers.",
  alternates: { canonical: "/guides" },
  openGraph: {
    title: "Salary Guides & Global Pay Research",
    description:
      "In-depth guides on comparing international salaries, purchasing power parity, cost of living, and global career decisions.",
    url: "/guides",
  },
};

export default function GuidesIndexPage() {
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/guides", label: "Guides" },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbLd(crumbs),
      {
        "@type": "CollectionPage",
        url: abs("/guides"),
        name: "Salary Guides & Global Pay Research",
      },
    ],
  };

  return (
    <ContentShell crumbs={crumbs} jsonLd={jsonLd}>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Salary Guides &amp; Global Pay Research
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted">
        Practical guides to help you interpret international salary benchmarks,
        adjust for cost of living and purchasing power, and evaluate
        cross-border job offers.
      </p>

      <div className="mt-6 grid gap-4">
        {GUIDES.map((g) => (
          <article
            key={g.slug}
            className="rounded-xl border border-border bg-surface/40 p-5 transition-colors hover:border-accent/50"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
              <span className="font-semibold uppercase tracking-wide text-accent">
                {g.category}
              </span>
              <span aria-hidden>·</span>
              <span>{g.readMinutes} min read</span>
              <span aria-hidden>·</span>
              <span>Updated {g.updatedAt}</span>
            </div>
            <h2 className="mt-1.5 text-lg font-bold tracking-tight text-text">
              <Link href={`/guides/${g.slug}`} className="hover:text-accent">
                {g.title}
              </Link>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">
              {g.description}
            </p>
            <Link
              href={`/guides/${g.slug}`}
              className="mt-3 inline-block text-xs font-semibold text-accent hover:underline"
            >
              Read guide →
            </Link>
          </article>
        ))}
      </div>

      <section className="mt-8 rounded-xl border border-border bg-surface/30 p-5">
        <h2 className="text-base font-bold text-text">
          Want to see how the numbers are calculated?
        </h2>
        <p className="mt-1.5 text-sm text-text-muted">
          Read our full{" "}
          <Link href="/methodology" className="text-accent hover:underline">
            Methodology &amp; Data Sources
          </Link>{" "}
          breakdown covering US BLS OEWS, World Bank GNI PPP, ILOSTAT ISCO-08,
          and UNDP HDI.
        </p>
      </section>
    </ContentShell>
  );
}
