import Link from "next/link";
import SalaryExplorer from "@/components/SalaryExplorer";
import CountryProfessions from "@/components/CountryProfessions";
import Sources from "@/components/Sources";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import CurrencySwitcher from "@/components/CurrencySwitcher";
import SiteFooter from "@/components/SiteFooter";
import JsonLd from "@/components/JsonLd";
import { COUNTRIES, OCCUPATIONS } from "@/lib/data";
import { GUIDES } from "@/lib/guides";

// A few high-interest roles to seed internal links from the home page.
const POPULAR = [
  "software-engineer", "ai-engineer", "data-scientist", "nurse",
  "physician", "teacher", "accountant", "lawyer", "pilot", "electrician",
];

export default function Home() {
  const popular = POPULAR.map((id) => OCCUPATIONS.find((o) => o.id === id)).filter(
    (o): o is NonNullable<typeof o> => Boolean(o),
  );
  const featuredGuides = GUIDES.slice(0, 3);

  return (
    <main className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-5 sm:py-8 lg:max-w-6xl">
      <JsonLd />
      {/* top bar */}
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3 px-1">
        <span className="text-lg font-bold tracking-tight">
          SalaryCompare<span className="text-accent">.ai</span>
        </span>
        <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-4 text-sm text-text-muted">
          <Link href="/professions" className="transition-colors hover:text-text">
            Professions
          </Link>
          <Link href="/countries" className="transition-colors hover:text-text">
            Countries
          </Link>
          <Link href="/guides" className="transition-colors hover:text-text">
            Guides
          </Link>
          <Link href="/methodology" className="transition-colors hover:text-text">
            Methodology
          </Link>
          <Link href="/about" className="transition-colors hover:text-text">
            About
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <CurrencySwitcher />
          <LanguageSwitcher />
        </div>
      </header>

      <SalaryExplorer />

      <CountryProfessions />

      {/* Featured editorial guides */}
      <section aria-labelledby="guides-heading" className="mt-10">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="guides-heading" className="text-lg font-bold tracking-tight text-text">
            Global Salary Guides &amp; Research
          </h2>
          <Link href="/guides" className="text-xs font-semibold text-accent hover:underline">
            All guides →
          </Link>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {featuredGuides.map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}`}
              className="rounded-xl border border-border bg-surface/40 p-4 transition-colors hover:border-accent/50"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                {g.category} · {g.readMinutes} min read
              </p>
              <h3 className="mt-1 text-sm font-bold text-text">{g.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-text-muted">
                {g.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Editorial overview & FAQ */}
      <section aria-labelledby="about-tool-heading" className="mt-10 rounded-xl border border-border bg-surface/30 p-5 sm:p-6">
        <h2 id="about-tool-heading" className="text-lg font-bold tracking-tight text-text">
          How to compare salaries across countries accurately
        </h2>
        <div className="mt-3 space-y-3 text-sm leading-relaxed text-text-muted">
          <p>
            SalaryCompare.ai benchmarks estimated annual gross pay for{" "}
            <strong className="text-text">{OCCUPATIONS.length} professions</strong>{" "}
            across{" "}
            <strong className="text-text">{COUNTRIES.length} countries</strong>,
            combining official US Bureau of Labor Statistics (BLS OEWS)
            occupational medians with World Bank national income and
            cost-of-living data, ILOSTAT occupation-group earnings ratios, and
            UNDP Human Development Index scores.
          </p>
          <p>
            Because headline pay alone can be misleading, use the scatter chart
            above to weigh gross salary against local cost of living and quality
            of life. Switch between currencies or annual, monthly, and weekly
            periods at any time, or read our{" "}
            <Link href="/methodology" className="text-accent hover:underline">
              full methodology
            </Link>{" "}
            to see how estimates are built and what their limitations are.
          </p>
        </div>

        <div className="mt-5 grid gap-4 border-t border-border/60 pt-5 sm:grid-cols-2">
          <div>
            <h3 className="text-sm font-bold text-text">
              Are these figures gross or net (after tax)?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-text-muted">
              All figures represent estimated pre-tax (gross) annual pay. Because
              income tax brackets and social security contributions vary widely
              by country and household status, always check local net-pay
              calculators when evaluating a specific offer.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-text">
              Why does cost-of-living adjustment change the rankings?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-text-muted">
              High-wage countries often have higher housing, childcare, and
              service prices. Adjusting by Purchasing Power Parity (PPP) price
              levels highlights where a profession&apos;s salary stretches
              furthest for everyday living.
            </p>
          </div>
        </div>
      </section>

      {/* Internal links — crawlable entry points to every page */}
      <nav aria-label="Browse" className="mt-8">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/professions"
            className="rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-sm font-semibold text-accent transition-colors hover:bg-accent/20"
          >
            All professions →
          </Link>
          <Link
            href="/countries"
            className="rounded-full border border-border bg-surface/50 px-4 py-1.5 text-sm font-medium text-text transition-colors hover:border-accent/50"
          >
            All countries →
          </Link>
          <Link
            href="/guides"
            className="rounded-full border border-border bg-surface/50 px-4 py-1.5 text-sm font-medium text-text transition-colors hover:border-accent/50"
          >
            Salary guides →
          </Link>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {popular.map((o) => (
            <Link
              key={o.id}
              href={`/professions/${o.id}`}
              className="rounded-full border border-border bg-surface/40 px-3 py-1 text-xs text-text-muted transition-colors hover:border-accent/50 hover:text-text"
            >
              {o.label}
            </Link>
          ))}
        </div>
      </nav>

      <Sources />

      <SiteFooter />
    </main>
  );
}
