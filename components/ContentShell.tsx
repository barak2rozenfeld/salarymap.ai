import Link from "next/link";
import type { ReactNode } from "react";
import CookieSettingsButton from "./CookieSettingsButton";
import CurrencySwitcher from "./CurrencySwitcher";
import FxNote from "./FxNote";
import { OPERATOR } from "@/lib/seo";
import { APP_VERSION, APP_RELEASE_DATE } from "@/lib/version";

export type Crumb = { href: string; label: string };

/**
 * Server-rendered shell for the static, indexable content pages
 * (professions / countries / salary combos). Keeps a consistent header,
 * breadcrumb, internal-link footer and optional JSON-LD — all crawlable.
 */
export default function ContentShell({
  children,
  crumbs,
  jsonLd,
}: {
  children: ReactNode;
  crumbs?: Crumb[];
  jsonLd?: object;
}) {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-5 sm:py-8">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      <header className="mb-5 flex flex-wrap items-center justify-between gap-2 px-1">
        <Link href="/" className="text-lg font-bold tracking-tight">
          SalaryCompare<span className="text-accent">.ai</span>
        </Link>
        <div className="flex items-center gap-3">
          <nav className="flex flex-wrap items-center gap-4 text-sm text-text-muted">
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
          </nav>
          <CurrencySwitcher />
        </div>
      </header>

      {crumbs && crumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-4 px-1 text-xs text-text-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            {crumbs.map((c, i) => (
              <li key={c.href} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden className="text-text-muted/50">/</span>}
                {i === crumbs.length - 1 ? (
                  <span className="text-text">{c.label}</span>
                ) : (
                  <Link href={c.href} className="transition-colors hover:text-text">
                    {c.label}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}

      <FxNote className="mb-4" />

      {children}

      <footer className="mt-10 border-t border-border/60 pt-6 px-1 text-xs text-text-muted">
        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/" className="transition-colors hover:text-text">
            Home
          </Link>
          <Link href="/professions" className="transition-colors hover:text-text">
            All professions
          </Link>
          <Link href="/countries" className="transition-colors hover:text-text">
            All countries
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
          <Link href="/contact" className="transition-colors hover:text-text">
            Contact
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-text">
            Privacy
          </Link>
          <Link href="/cookies" className="transition-colors hover:text-text">
            Cookies
          </Link>
          <Link href="/terms" className="transition-colors hover:text-text">
            Terms
          </Link>
          <CookieSettingsButton />
        </nav>
        <p className="mt-4 leading-relaxed text-text-muted/70">
          Salary figures are modelled estimates built from public World Bank, UNDP,
          ILOSTAT and US BLS data — not individual offers. See our{" "}
          <Link href="/methodology" className="text-accent hover:underline">
            methodology
          </Link>{" "}
          for details.
        </p>
        <p className="mt-2 text-text-muted/60">© {new Date().getFullYear()} {OPERATOR.name} · SalaryCompare.ai</p>
        <p className="mt-1 text-text-muted/50">Version {APP_VERSION} · Released {APP_RELEASE_DATE}</p>
      </footer>
    </main>
  );
}
