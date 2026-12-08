const SOURCES: { name: string; use: string; href: string; license: string }[] = [
  { name: "ILOSTAT — International Labour Organization", use: "Salaries by occupation & country", href: "https://ilostat.ilo.org/", license: "CC BY 4.0" },
  { name: "U.S. Bureau of Labor Statistics (OEWS)", use: "US salaries & percentiles", href: "https://www.bls.gov/oes/", license: "Public domain" },
  { name: "OECD", use: "Average wages, taxes, working hours", href: "https://www.oecd.org/", license: "OECD Terms (commercial OK)" },
  { name: "Eurostat", use: "EU earnings & price levels", href: "https://ec.europa.eu/eurostat", license: "CC BY 4.0 (EU data)" },
  { name: "World Bank — ICP / Price Level Index", use: "Cost of living & PPP", href: "https://data.worldbank.org/", license: "CC BY 4.0" },
  { name: "UNDP — Human Development Reports", use: "Quality of life (HDI)", href: "https://hdr.undp.org/", license: "CC BY 3.0 IGO" },
  { name: "Frankfurter (European Central Bank)", use: "Currency conversion", href: "https://frankfurter.dev/", license: "Free, commercial OK" },
];

export default function Sources() {
  return (
    <section className="mt-6 rounded-2xl border border-border bg-surface/40 p-5">
      <h2 className="text-sm font-semibold tracking-wide text-text">
        Sources &amp; methodology
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-text-muted">
        The figures shown here are currently{" "}
        <span className="font-medium text-text">illustrative placeholders</span> used to
        build the experience. The live site will draw on the public, commercially
        licensed datasets below. Salaries are normalized to gross annual{" "}
        <span className="tabular">USD</span>; cost-of-living and quality-of-life are
        indices (0–100). Each published page will cite its exact source and the date it
        was last updated.
      </p>
      <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {SOURCES.map((s) => (
          <li key={s.name} className="rounded-xl border border-border/70 bg-surface/50 px-3 py-2">
            <a href={s.href} target="_blank" rel="noopener noreferrer"
              className="text-sm font-medium text-text transition-colors hover:text-accent">
              {s.name}
            </a>
            <div className="mt-0.5 text-xs text-text-muted">
              {s.use} · <span className="text-text-muted/80">{s.license}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
