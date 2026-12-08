"use client";

import { useI18n } from "./LocaleProvider";

const SOURCES: { id: string; href: string }[] = [
  { id: "ilostat", href: "https://ilostat.ilo.org/" },
  { id: "bls", href: "https://www.bls.gov/oes/" },
  { id: "oecd", href: "https://www.oecd.org/" },
  { id: "eurostat", href: "https://ec.europa.eu/eurostat" },
  { id: "worldbank", href: "https://data.worldbank.org/" },
  { id: "undp", href: "https://hdr.undp.org/" },
  { id: "frankfurter", href: "https://frankfurter.dev/" },
];

export default function Sources() {
  const { t } = useI18n();
  return (
    <section className="mt-6 rounded-2xl border border-border bg-surface/40 p-5">
      <h2 className="text-sm font-semibold tracking-wide text-text">
        {t("sources.heading")}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-text-muted">
        {t("sources.intro")}
      </p>
      <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {SOURCES.map((s) => (
          <li key={s.id} className="lift rounded-xl border border-border/70 bg-surface/50 px-3 py-2 hover:border-accent/35">
            <a href={s.href} target="_blank" rel="noopener noreferrer"
              className="text-sm font-medium text-text transition-colors hover:text-accent">
              {t(`sources.items.${s.id}.name`)}
            </a>
            <div className="mt-0.5 text-xs text-text-muted">
              {t(`sources.items.${s.id}.use`)} ·{" "}
              <span className="text-text-muted/80">{t(`sources.items.${s.id}.license`)}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
