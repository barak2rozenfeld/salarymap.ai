"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Dropdown from "./Dropdown";
import ScatterChart from "./ScatterChart";
import SalaryBars from "./SalaryBars";
import ValueBars from "./ValueBars";
import InsightSummary from "./InsightSummary";
import StatCards from "./StatCards";
import DataTable from "./DataTable";
import AdSlot from "./AdSlot";
import CountryPicker from "./CountryPicker";
import { useI18n } from "./LocaleProvider";
import {
  COUNTRIES,
  METRICS,
  OCCUPATIONS,
  REGIONS,
  buildPoints,
  buildRanking,
  buildTable,
  flagUrl,
  indefiniteArticle,
  keyStats,
  lowerLabel,
  regionOf,
  salaryFor,
  type MetricId,
  type Region,
} from "@/lib/data";
import { guessCountryCode } from "@/lib/geo";
import { useCurrency } from "./CurrencyProvider";
import FxNote from "./FxNote";

type View = "map" | "ranking" | "value";

const ALL_CODES: string[] = COUNTRIES.map((c) => c.code);
const REGION_CODES: Record<Region, string[]> = REGIONS.reduce(
  (acc, r) => {
    acc[r] = COUNTRIES.filter((c) => c.region === r).map((c) => c.code);
    return acc;
  },
  {} as Record<Region, string[]>,
);
const STORAGE_KEY = "salarymap.countries";

// First-visit selection: capped so the map stays readable; visitors add more.
const DEFAULT_SIZE = 40;
const REGION_SHARE = 14;
const CORE_CODES = [
  "US", "CA", "GB", "IE", "DE", "NL", "CH", "FR", "ES", "IT", "PT", "PL", "SE", "NO",
  "DK", "AU", "NZ", "SG", "JP", "KR", "AE", "IL", "IN", "CN", "BR", "MX", "ZA",
].filter((c) => ALL_CODES.includes(c));

/** Visitor's country + its region's leading countries + well-known destinations, topped up in dataset order. */
function defaultSelection(youCode: string | null): Set<string> {
  const out = new Set<string>();
  const add = (c: string) => out.size < DEFAULT_SIZE && out.add(c);
  const region = youCode ? regionOf(youCode) : null;
  if (youCode && ALL_CODES.includes(youCode)) add(youCode);
  if (region) REGION_CODES[region].slice(0, REGION_SHARE).forEach(add);
  CORE_CODES.forEach(add);
  ALL_CODES.forEach(add);
  return out;
}
const YOU_KEY = "salarymap.you";

// Ordered list of distinct fields/categories (derived from the dataset).
const FIELDS: string[] = (() => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const o of OCCUPATIONS) {
    if (!seen.has(o.category)) {
      seen.add(o.category);
      out.push(o.category);
    }
  }
  return out;
})();

export default function SalaryExplorer({
  initialOccId,
  focusCountryCode,
  embedded = false,
}: {
  /** Seed the explorer to a given profession (profession pages). */
  initialOccId?: string;
  /** Highlight a given country as "you" (country pages). */
  focusCountryCode?: string;
  /** Rendered inside another page: no own <h1>, no ad slots. */
  embedded?: boolean;
} = {}) {
  const { t, locale, country, occupation } = useI18n();
  const { fmt } = useCurrency();
  const seedOcc =
    initialOccId && OCCUPATIONS.some((o) => o.id === initialOccId)
      ? initialOccId
      : "software-engineer";
  const [occId, setOccId] = useState(seedOcc);
  const [metricId, setMetricId] = useState<MetricId>("quality-of-life");
  const [view, setView] = useState<View>("map");
  // Field/domain filter — lets users browse a whole field, not just one role.
  const [field, setField] = useState<string | null>(null);
  const HeadingTag = (embedded ? "h2" : "h1") as "h1" | "h2";
  // Which countries are shown. Deterministic default (no visitor country) →
  // hydration-safe; the saved subset or a visitor-tailored default is applied on mount.
  const [selected, setSelected] = useState<Set<string>>(() => defaultSelection(null));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [youCode, setYouCode] = useState<string | null>(
    focusCountryCode && ALL_CODES.includes(focusCountryCode) ? focusCountryCode : null,
  );

  // Resolve the visitor's country (client-only): a page-level focus wins, then a
  // saved choice, else a best-effort guess.
  useEffect(() => {
    if (focusCountryCode && ALL_CODES.includes(focusCountryCode)) return;
    try {
      const saved = window.localStorage.getItem(YOU_KEY);
      if (saved && ALL_CODES.includes(saved)) {
        setYouCode(saved);
        return;
      }
    } catch {
      /* ignore */
    }
    setYouCode(guessCountryCode());
  }, []);

  const setYou = (code: string) => {
    setYouCode(code);
    try {
      window.localStorage.setItem(YOU_KEY, code);
    } catch {
      /* ignore */
    }
  };

  // Restore saved country selection (client-only; avoids hydration mismatch).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const codes = raw ? (JSON.parse(raw) as string[]).filter((c) => ALL_CODES.includes(c)) : [];
      if (codes.length) {
        setSelected(new Set(codes));
        return;
      }
      const focus = focusCountryCode && ALL_CODES.includes(focusCountryCode) ? focusCountryCode : null;
      const savedYou = window.localStorage.getItem(YOU_KEY);
      setSelected(
        defaultSelection(focus ?? (savedYou && ALL_CODES.includes(savedYou) ? savedYou : guessCountryCode())),
      );
    } catch {
      /* ignore malformed storage */
    }
  }, []);

  const updateSelected = (next: Set<string>) => {
    setSelected(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    } catch {
      /* ignore */
    }
  };
  const toggleRegion = (r: Region) => {
    const codes = REGION_CODES[r];
    const allOn = codes.every((c) => selected.has(c));
    const next = new Set(selected);
    codes.forEach((c) => (allOn ? next.delete(c) : next.add(c)));
    updateSelected(next);
  };

  const occ = OCCUPATIONS.find((o) => o.id === occId)!;
  // Pick a whole field: narrow the role list and jump to its first role if the
  // current selection is outside the field.
  const pickField = (cat: string | null) => {
    setField(cat);
    if (cat && occ.category !== cat) {
      const first = OCCUPATIONS.find((o) => o.category === cat);
      if (first) setOccId(first.id);
    }
  };
  const occOptions = (field ? OCCUPATIONS.filter((o) => o.category === field) : OCCUPATIONS).map(
    (o) => ({ id: o.id, label: occupation(o.id, o.label), group: t(`categories.${o.category}`) }),
  );
  const metric = METRICS.find((m) => m.id === metricId)!;
  const metricLabel = t(`metrics.${metric.id}`);
  // Only English injects an "a"/"an" article; other locales phrase the title
  // themselves (avoids gendered-article issues in de/es/fr/pt and RTL he/ar).
  const article = locale === "en" ? indefiniteArticle(occ.label) : "";
  // Localized occupation label + a mid-sentence form for the hero.
  const occLabel = occupation(occ.id, occ.label);
  const heroLabel = locale === "en" ? lowerLabel(occ.label) : occLabel;
  const countries = useMemo(() => COUNTRIES.filter((c) => selected.has(c.code)), [selected]);
  // Localize country names once here so every child (chart, table, stats) inherits them.
  const points = useMemo(
    () => buildPoints(occId, metric, countries).map((p) => ({ ...p, name: country(p.code, p.name) })),
    [occId, metric, countries, country],
  );
  const ranking = useMemo(
    () => buildRanking(occId, countries).map((p) => ({ ...p, name: country(p.code, p.name) })),
    [occId, countries, country],
  );
  const table = useMemo(
    () => buildTable(occId, countries).map((r) => ({ ...r, name: country(r.code, r.name) })),
    [occId, countries, country],
  );
  const stats = useMemo(() => keyStats(table), [table]);

  // Each region chip is a multi-select toggle: "on" (all in), "partial", or off.
  const regionChips = REGIONS.map((r) => {
    const codes = REGION_CODES[r];
    const on = codes.filter((c) => selected.has(c)).length;
    return {
      id: r,
      label: t(`regions.${r}`),
      total: codes.length,
      on,
      state: on === 0 ? "off" : on === codes.length ? "on" : "partial",
    } as const;
  });
  const allOn = selected.size === ALL_CODES.length;

  const quickPicks = OCCUPATIONS.filter((o) => o.id !== occId).slice(0, 5);

  const youCountry = youCode ? COUNTRIES.find((c) => c.code === youCode) : undefined;
  const youSalary = youCountry ? salaryFor(occId, youCountry) : null;
  // Rank of the home country by salary across ALL countries (not just selected).
  const fullRanking = useMemo(() => buildRanking(occId), [occId]);
  const youRank = youCountry
    ? fullRanking.findIndex((r) => r.code === youCountry.code) + 1
    : 0;
  const youTotal = fullRanking.length;

  // All countries as a searchable, region-grouped list for the "your country" picker.
  const countryOptions = useMemo(() => {
    const ri = (r?: Region) => (r ? REGIONS.indexOf(r) : REGIONS.length);
    return COUNTRIES.map((c) => ({
      id: c.code,
      label: country(c.code, c.name),
      group: c.region ? t(`regions.${c.region}`) : "",
      _r: c.region,
    }))
      .sort((a, b) => ri(a._r) - ri(b._r) || a.label.localeCompare(b.label))
      .map(({ id, label, group }) => ({ id, label, group }));
  }, [country, t]);

  return (
    <section className="ring-glow rounded-3xl border border-border bg-surface/50 p-4 shadow-2xl shadow-black/50 backdrop-blur-md sm:p-7">
      {!embedded && <AdSlot className="mb-5" />}

      {/* title + view toggle */}
      <header className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <HeadingTag className="text-2xl font-bold leading-tight tracking-tight sm:text-[34px]">
            {view === "map" ? (
              <>
                <span className="text-text-muted">
                  {t("hero.titleBefore")}
                  {article && `${article} `}
                </span>
                <motion.span key={occId} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }} className="gradient-text">
                  {heroLabel}
                </motion.span>
                <span className="text-text">{t("hero.titleAfter")}</span>
              </>
            ) : (
              <>
                <motion.span key={occId} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }} className="gradient-text">
                  {occLabel}
                </motion.span>
                <span className="text-text">{t("hero.rankingAfter")}</span>
              </>
            )}
          </HeadingTag>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-text-muted">
            <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs font-medium text-accent">
              {t(`categories.${occ.category}`)}
            </span>
            <span>
              {view === "map"
                ? t("hero.subtitle", { metric: metricLabel })
                : t("hero.subtitleRanking")}
            </span>
          </p>
        </div>

        <div className="flex shrink-0 rounded-full border border-border bg-surface p-1 text-sm">
          {(["map", "ranking", "value"] as View[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`relative rounded-full px-3.5 py-1.5 font-medium transition-colors ${
                view === v ? "text-bg" : "text-text-muted hover:text-text"
              }`}
            >
              {view === v && (
                <motion.span layoutId="viewpill" className="absolute inset-0 rounded-full bg-accent"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }} />
              )}
              <span className="relative z-10">{t(`views.${v}`)}</span>
            </button>
          ))}
        </div>
      </header>

      {/* field/domain filter — one compact, horizontally-scrollable row */}
      <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          onClick={() => pickField(null)}
          aria-pressed={field === null}
          className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
            field === null
              ? "border-accent bg-accent text-bg"
              : "border-border text-text-muted hover:border-accent/50 hover:text-text"
          }`}
        >
          {t("controls.allFields")}
        </button>
        {FIELDS.map((cat) => (
          <button
            key={cat}
            onClick={() => pickField(cat)}
            aria-pressed={field === cat}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              field === cat
                ? "border-accent bg-accent text-bg"
                : "border-border text-text-muted hover:border-accent/50 hover:text-text"
            }`}
          >
            {t(`categories.${cat}`)}
          </button>
        ))}
      </div>

      {/* desktop: controls sidebar + large viz · mobile/tablet: clean stack */}
      <div className="lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start lg:gap-7">
        {/* controls */}
        <div className="flex flex-col gap-4 lg:sticky lg:top-4 lg:rounded-2xl lg:border lg:border-border/60 lg:bg-bg/20 lg:p-4">
          {/* primary controls — occupation (+ compare-by) */}
          <div className="flex flex-col gap-3">
            <Dropdown
              caption={t("controls.occupation")}
              value={occId}
              options={occOptions}
              onChange={setOccId}
              searchable
              searchPlaceholder={t("controls.search")}
            />
            {view === "map" && (
              <Dropdown
                caption={t("controls.compareBy")}
                value={metricId}
                options={METRICS.map((m) => ({ id: m.id, label: t(`metrics.${m.id}`) }))}
                onChange={(id) => setMetricId(id as MetricId)}
              />
            )}
          </div>

          {/* your country — pick any country; shows its salary & global rank */}
          <div className="flex flex-col gap-2">
            <Dropdown
              caption={t("you.label")}
              value={youCode ?? ""}
              placeholder={t("you.choose")}
              options={countryOptions}
              onChange={setYou}
              searchable
              searchPlaceholder={t("controls.search")}
            />
            {youCountry && (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-accent/40 bg-accent/10 px-3 py-2 text-sm text-text">
                <span aria-hidden>📍</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={flagUrl(youCountry.code)} alt="" width={20} height={14} className="flag-chip h-3.5 w-5" />
                <span className="font-medium">{country(youCountry.code, youCountry.name)}</span>
                {youRank > 0 && (
                  <span className="rounded-full bg-accent/20 px-2 py-0.5 text-xs font-semibold text-accent">
                    #{youRank} / {youTotal}
                  </span>
                )}
                {youSalary != null && <span className="text-text-muted">{fmt(youSalary)}</span>}
                <button
                  type="button"
                  onClick={() => {
                    const r = regionOf(youCountry.code);
                    const next = new Set(selected);
                    if (r) REGION_CODES[r].forEach((c) => next.add(c));
                    else next.add(youCountry.code);
                    updateSelected(next);
                  }}
                  title={t("you.focus")}
                  className="ms-1 rounded-full border border-accent/50 px-2.5 py-0.5 text-xs font-semibold text-accent transition-colors hover:bg-accent/20"
                >
                  {t("you.addRegion")}
                </button>
              </div>
            )}
          </div>

          {/* country filter: toggle whole regions, then fine-tune individuals */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => updateSelected(new Set(allOn ? [] : ALL_CODES))}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                allOn
                  ? "border-accent bg-accent text-bg"
                  : "border-border text-text-muted hover:border-accent/50 hover:text-text"
              }`}
            >
              {t("regions.all")}
              <span className={`ms-1.5 text-xs ${allOn ? "text-bg/70" : "text-text-muted/70"}`}>{selected.size}</span>
            </button>
            {regionChips.map((c) => (
              <button
                key={c.id}
                onClick={() => toggleRegion(c.id)}
                aria-pressed={c.state !== "off"}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  c.state === "on"
                    ? "border-accent bg-accent text-bg"
                    : c.state === "partial"
                      ? "border-accent/70 bg-accent/12 text-text"
                      : "border-border text-text-muted hover:border-accent/50 hover:text-text"
                }`}
              >
                {c.label}
                <span className={`ms-1.5 text-xs ${c.state === "on" ? "text-bg/70" : "text-text-muted/70"}`}>
                  {c.state === "partial" ? `${c.on}/${c.total}` : c.total}
                </span>
              </button>
            ))}
            <button
              onClick={() => setPickerOpen(true)}
              className="shrink-0 rounded-full border border-dashed border-accent/50 px-3.5 py-1.5 text-sm font-semibold text-accent transition-colors hover:bg-accent/10"
            >
              + {t("picker.open")}
            </button>
          </div>
        </div>

        {/* visualization + readouts */}
        <div className="mt-5 min-w-0 lg:mt-0">
          {countries.length === 0 ? (
            <div className="flex h-[300px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border text-center">
              <span className="text-3xl" aria-hidden>🌍</span>
              <p className="max-w-xs text-sm text-text-muted">{t("picker.empty")}</p>
              <button
                onClick={() => updateSelected(new Set(ALL_CODES))}
                className="rounded-full border border-accent/60 px-4 py-1.5 text-sm font-semibold text-accent transition-colors hover:bg-accent/10"
              >
                {t("picker.selectAll")}
              </button>
            </div>
          ) : view === "map" ? (
            <ScatterChart points={points} metric={metric} youCode={youCode} />
          ) : view === "ranking" ? (
            <SalaryBars points={ranking} />
          ) : (
            <ValueBars rows={table} />
          )}

          {countries.length > 0 && <StatCards stats={stats} />}

          <InsightSummary occupation={occLabel} points={points} metricLabel={metricLabel} higherIsBetter={metric.higherIsBetter} article={article ? article[0].toUpperCase() + article.slice(1) : ""} />

          <DataTable rows={table} />

          <FxNote className="mt-2" />
        </div>
      </div>

      {!embedded && <AdSlot className="mt-6" />}

      <div className="mt-6">
        <p className="mb-3 text-sm font-medium text-text-muted">{t("controls.explore")}</p>
        <div className="flex flex-wrap gap-2.5">
          {quickPicks.map((o) => (
            <button
              key={o.id}
              onClick={() => setOccId(o.id)}
              className="rounded-full border border-border bg-surface px-4 py-2 text-sm text-text transition-colors hover:border-accent/60 hover:text-accent"
            >
              {occupation(o.id, o.label)}
            </button>
          ))}
        </div>
      </div>

      <CountryPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        selected={selected}
        onChange={updateSelected}
      />
    </section>
  );
}
