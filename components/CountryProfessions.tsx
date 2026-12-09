"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Dropdown from "./Dropdown";
import { useI18n } from "./LocaleProvider";
import { useCurrency } from "./CurrencyProvider";
import FxNote from "./FxNote";
import { COUNTRIES, OCCUPATIONS, REGIONS, flagUrl, salaryFor, type Region } from "@/lib/data";
import { guessCountryCode } from "@/lib/geo";

const YOU_KEY = "salarymap.you";
const FIELDS: string[] = [...new Set(OCCUPATIONS.map((o) => o.category))];
const TOP_N = 15;

/** Reverse view: pick a country, see its professions ranked by estimated pay. */
export default function CountryProfessions() {
  const { t, country, occupation } = useI18n();
  const { fmt } = useCurrency();
  // Deterministic first render (hydration-safe); visitor's country applied on mount.
  const [code, setCode] = useState("US");
  const [field, setField] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let guess: string | null = null;
    try {
      guess = window.localStorage.getItem(YOU_KEY);
    } catch {
      /* ignore */
    }
    guess = guess || guessCountryCode();
    if (guess && COUNTRIES.some((c) => c.code === guess)) setCode(guess);
  }, []);

  const c = COUNTRIES.find((x) => x.code === code) ?? COUNTRIES[0];

  const countryOptions = useMemo(() => {
    const ri = (r?: Region | null) => (r ? REGIONS.indexOf(r) : REGIONS.length);
    return COUNTRIES.map((x) => ({
      id: x.code,
      label: country(x.code, x.name),
      group: x.region ? t(`regions.${x.region}`) : "",
      r: ri(x.region),
    }))
      .sort((a, b) => a.r - b.r || a.label.localeCompare(b.label))
      .map(({ id, label, group }) => ({ id, label, group }));
  }, [country, t]);

  const rows = useMemo(
    () =>
      OCCUPATIONS.filter((o) => !field || o.category === field)
        .map((o) => ({ id: o.id, label: occupation(o.id, o.label), category: o.category, salary: salaryFor(o.id, c) }))
        .sort((a, b) => b.salary - a.salary),
    [c, field, occupation],
  );
  const shown = showAll ? rows : rows.slice(0, TOP_N);
  const max = Math.max(...rows.map((r) => r.salary), 1);
  const slug = c.code.toLowerCase();

  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
        {t("byCountry.title", { country: country(c.code, c.name) })}
      </h2>
      <p className="mt-1 text-sm text-text-muted">{t("byCountry.subtitle")}</p>

      <div className="mt-4 max-w-sm">
        <Dropdown
          caption={t("byCountry.pick")}
          value={code}
          options={countryOptions}
          onChange={(id) => {
            setCode(id);
            setShowAll(false);
          }}
          searchable
          searchPlaceholder={t("controls.search")}
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {[null, ...FIELDS].map((f) => (
          <button
            key={f ?? "all"}
            type="button"
            onClick={() => {
              setField(f);
              setShowAll(false);
            }}
            aria-pressed={field === f}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              field === f
                ? "border-accent bg-accent text-bg"
                : "border-border text-text-muted hover:border-accent/50 hover:text-text"
            }`}
          >
            {f ? t(`categories.${f}`) : t("controls.allFields")}
          </button>
        ))}
      </div>

      <ol className="mt-4 space-y-1.5">
        {shown.map((r, i) => (
          <li key={r.id}>
            <Link
              href={`/salary/${r.id}/${slug}`}
              className="group flex items-center gap-3 rounded-xl border border-border/60 bg-surface/40 px-3 py-2 transition-colors hover:border-accent/50"
            >
              <span className="w-6 shrink-0 text-end text-xs tabular text-text-muted">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-sm font-medium text-text group-hover:text-accent">{r.label}</span>
                  <span className="shrink-0 text-sm font-semibold tabular text-text">{fmt(r.salary)}</span>
                </span>
                <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-white/8">
                  <motion.span
                    className="block h-full rounded-full bg-accent/70"
                    initial={false}
                    animate={{ width: `${(r.salary / max) * 100}%` }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>

      {rows.length > TOP_N && (
        <button
          type="button"
          onClick={() => setShowAll((s) => !s)}
          className="mt-3 rounded-full border border-accent/60 px-4 py-1.5 text-sm font-semibold text-accent transition-colors hover:bg-accent/10"
        >
          {showAll ? t("byCountry.showLess") : t("byCountry.showAll", { count: rows.length })}
        </button>
      )}

      <div className="mt-3 flex items-center gap-2 text-xs text-text-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={flagUrl(c.code)} alt="" width={18} height={13} className="flag-chip h-[13px] w-[18px]" />
        <Link href={`/countries/${slug}`} className="hover:text-accent">
          {t("byCountry.more", { country: country(c.code, c.name) })}
        </Link>
      </div>
      <FxNote className="mt-2" />
    </section>
  );
}
