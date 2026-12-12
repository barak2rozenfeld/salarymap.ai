import Link from "next/link";
import SalaryExplorer from "@/components/SalaryExplorer";
import CountryProfessions from "@/components/CountryProfessions";
import Sources from "@/components/Sources";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import CurrencySwitcher from "@/components/CurrencySwitcher";
import SiteFooter from "@/components/SiteFooter";
import JsonLd from "@/components/JsonLd";
import { OCCUPATIONS } from "@/lib/data";

// A few high-interest roles to seed internal links from the home page.
const POPULAR = [
  "software-engineer", "ai-engineer", "data-scientist", "nurse",
  "physician", "teacher", "accountant", "lawyer", "pilot", "electrician",
];

export default function Home() {
  const popular = POPULAR.map((id) => OCCUPATIONS.find((o) => o.id === id)).filter(
    (o): o is NonNullable<typeof o> => Boolean(o),
  );

  return (
    <main className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-5 sm:py-8 lg:max-w-6xl">
      <JsonLd />
      {/* top bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="text-lg font-bold tracking-tight">
          SalaryCompare<span className="text-accent">.ai</span>
        </span>
        <div className="flex items-center gap-2">
          <CurrencySwitcher />
          <LanguageSwitcher />
        </div>
      </div>

      <SalaryExplorer />

      <CountryProfessions />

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
