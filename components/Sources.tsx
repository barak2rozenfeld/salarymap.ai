"use client";

import { DATASET_META } from "@/lib/data";
import { useI18n } from "./LocaleProvider";

// Real sources actually used by the pipeline (data/dataset.json meta).
const LINKS: Record<string, string> = {
  worldbank: "https://data.worldbank.org/",
  undp: "https://hdr.undp.org/",
  bls: "https://www.bls.gov/oes/",
  ilostat: "https://ilostat.ilo.org/",
};
const ORDER = ["worldbank", "undp", "bls", "ilostat"];
/** Bump whenever the salary model changes (published figures move). */
const METHODOLOGY_UPDATED = "2026-12-10";
const LICENSE_LINKS: Record<string, string> = {
  worldbank: "https://creativecommons.org/licenses/by/4.0/",
  undp: "https://creativecommons.org/licenses/by/3.0/igo/",
  ilostat: "https://creativecommons.org/licenses/by/4.0/",
};

export default function Sources() {
  const { t, locale } = useI18n();
  const fmtDate = (iso: string) => new Date(iso).toLocaleDateString(
    locale === "he" ? "he-IL" : "en-US",
    { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" },
  );
  const updated = fmtDate(DATASET_META.generatedAt);

  return (
    <section className="mt-6 rounded-2xl border border-border bg-surface/40 p-5">
      <h2 className="text-sm font-semibold tracking-wide text-text">
        {t("sources.heading")}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-text-muted">
        {t("sources.intro")}
      </p>
      <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {ORDER.map((id) => (
          <li key={id} className="lift rounded-xl border border-border/70 bg-surface/50 px-3 py-2 hover:border-accent/35">
            <a href={LINKS[id]} target="_blank" rel="noopener noreferrer"
              className="text-sm font-medium text-text transition-colors hover:text-accent">
              {t(`sources.items.${id}.name`)}
            </a>
            <div className="mt-0.5 text-xs text-text-muted">
              {t(`sources.items.${id}.use`)} ·{" "}
              {LICENSE_LINKS[id] ? (
                <a href={LICENSE_LINKS[id]} target="_blank" rel="noopener noreferrer license"
                  className="text-text-muted/80 underline decoration-dotted underline-offset-2 hover:text-accent">
                  {t(`sources.items.${id}.license`)}
                </a>
              ) : (
                <span className="text-text-muted/80">{t(`sources.items.${id}.license`)}</span>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 px-1 text-xs leading-relaxed text-text-muted/90">
        {t("sources.method")}
      </p>
      <p className="mt-2 px-1 text-xs text-text-muted/70">
        {t("sources.updated", { date: updated })} ·{" "}
        {t("sources.methodUpdated", { date: fmtDate(METHODOLOGY_UPDATED) })}
      </p>
    </section>
  );
}
