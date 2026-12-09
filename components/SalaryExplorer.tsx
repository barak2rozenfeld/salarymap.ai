"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Dropdown from "./Dropdown";
import ScatterChart from "./ScatterChart";
import SalaryBars from "./SalaryBars";
import InsightSummary from "./InsightSummary";
import StatCards from "./StatCards";
import DataTable from "./DataTable";
import AdSlot from "./AdSlot";
import { useI18n } from "./LocaleProvider";
import {
  COUNTRIES,
  METRICS,
  OCCUPATIONS,
  REGIONS,
  buildPoints,
  buildRanking,
  buildTable,
  countriesIn,
  flagUrl,
  formatUsd,
  indefiniteArticle,
  keyStats,
  lowerLabel,
  regionOf,
  salaryFor,
  type MetricId,
  type Region,
} from "@/lib/data";
import { guessCountryCode } from "@/lib/geo";

type View = "map" | "ranking";

export default function SalaryExplorer() {
  const { t, locale } = useI18n();
  const [occId, setOccId] = useState("software-engineer");
  const [metricId, setMetricId] = useState<MetricId>("quality-of-life");
  const [view, setView] = useState<View>("map");
  const [region, setRegion] = useState<Region | null>(null);
  const [youCode, setYouCode] = useState<string | null>(null);

  // Guess the visitor's country (client-only; timezone then locale).
  useEffect(() => {
    setYouCode(guessCountryCode());
  }, []);

  const occ = OCCUPATIONS.find((o) => o.id === occId)!;
  const metric = METRICS.find((m) => m.id === metricId)!;
  const metricLabel = t(`metrics.${metric.id}`);
  // English (incl. en-fallback locales) gets an "a"/"an" article; Hebrew has none.
  const article = locale === "he" ? "" : indefiniteArticle(occ.label);
  const countries = useMemo(() => countriesIn(region), [region]);
  const points = useMemo(() => buildPoints(occId, metric, countries), [occId, metric, countries]);
  const ranking = useMemo(() => buildRanking(occId, countries), [occId, countries]);
  const table = useMemo(() => buildTable(occId, countries), [occId, countries]);
  const stats = useMemo(() => keyStats(table), [table]);

  const regionChips: { id: Region | null; label: string; count: number }[] = [
    { id: null, label: t("regions.all"), count: countriesIn(null).length },
    ...REGIONS.map((r) => ({
      id: r,
      label: t(`regions.${r}`),
      count: countriesIn(r).length,
    })),
  ];

  const quickPicks = OCCUPATIONS.filter((o) => o.id !== occId).slice(0, 5);

  const youCountry = youCode ? COUNTRIES.find((c) => c.code === youCode) : undefined;
  const youSalary = youCountry ? salaryFor(occId, youCountry) : null;

  return (
    <section className="ring-glow rounded-3xl border border-border bg-surface/50 p-4 shadow-2xl shadow-black/50 backdrop-blur-md sm:p-7">
      <AdSlot className="mb-5" />

      {/* title + view toggle */}
      <header className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-[34px]">
            {view === "map" ? (
              <>
                <span className="text-text-muted">
                  {t("hero.titleBefore")}
                  {article && `${article} `}
                </span>
                <motion.span key={occId} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }} className="gradient-text">
                  {lowerLabel(occ.label)}
                </motion.span>
                <span className="text-text">{t("hero.titleAfter")}</span>
              </>
            ) : (
              <>
                <motion.span key={occId} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }} className="gradient-text">
                  {occ.label}
                </motion.span>
                <span className="text-text">{t("hero.rankingAfter")}</span>
              </>
            )}
          </h1>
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
          {(["map", "ranking"] as View[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`relative rounded-full px-4 py-1.5 font-medium transition-colors ${
                view === v ? "text-bg" : "text-text-muted hover:text-text"
              }`}
            >
              {view === v && (
                <motion.span layoutId="viewpill" className="absolute inset-0 rounded-full bg-accent"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }} />
              )}
              <span className="relative z-10">{v === "map" ? t("views.map") : t("views.ranking")}</span>
            </button>
          ))}
        </div>
      </header>

      {/* region filter: choose which countries to show */}
      <div className="mb-4 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {regionChips.map((c) => {
          const active = region === c.id;
          return (
            <button
              key={c.id ?? "all"}
              onClick={() => setRegion(c.id)}
              className={`relative shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? "border-accent text-bg"
                  : "border-border text-text-muted hover:border-accent/50 hover:text-text"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="regionpill"
                  className="absolute inset-0 rounded-full bg-accent"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <span className="relative z-10">
                {c.label}
                <span className={`ms-1.5 text-xs ${active ? "text-bg/70" : "text-text-muted/70"}`}>
                  {c.count}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* guessed home country */}
      {youCountry && (
        <button
          type="button"
          onClick={() => setRegion(regionOf(youCountry.code) ?? null)}
          title={t("you.focus")}
          className="mb-4 flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-sm text-text transition-colors hover:border-accent"
        >
          <span aria-hidden>📍</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={flagUrl(youCountry.code)} alt="" width={20} height={14} className="flag-chip h-3.5 w-5" />
          <span className="font-medium">
            {t("you.label")}: {youCountry.name}
          </span>
          {youSalary != null && (
            <span className="text-text-muted">· {formatUsd(youSalary)}</span>
          )}
        </button>
      )}

      {view === "map" ? (
        <ScatterChart points={points} metric={metric} youCode={youCode} />
      ) : (
        <SalaryBars points={ranking} />
      )}

      <StatCards stats={stats} />

      <InsightSummary occupation={occ.label} points={points} metricLabel={metricLabel} higherIsBetter={metric.higherIsBetter} article={article ? article[0].toUpperCase() + article.slice(1) : ""} />

      {/* controls */}
      <div className={`mt-7 grid grid-cols-1 gap-3 ${view === "map" ? "sm:grid-cols-2" : ""}`}>
        {view === "map" && (
          <Dropdown
            caption={t("controls.compareBy")}
            value={metricId}
            options={METRICS.map((m) => ({ id: m.id, label: t(`metrics.${m.id}`) }))}
            onChange={(id) => setMetricId(id as MetricId)}
          />
        )}
        <Dropdown
          caption={t("controls.occupation")}
          value={occId}
          options={OCCUPATIONS.map((o) => ({
            id: o.id,
            label: o.label,
            group: t(`categories.${o.category}`),
          }))}
          onChange={setOccId}
          searchable
        />
      </div>

      <DataTable rows={table} />

      <AdSlot className="mt-6" />

      <div className="mt-6">
        <p className="mb-3 text-sm font-medium text-text-muted">{t("controls.explore")}</p>
        <div className="flex flex-wrap gap-2.5">
          {quickPicks.map((o) => (
            <button
              key={o.id}
              onClick={() => setOccId(o.id)}
              className="rounded-full border border-border bg-surface px-4 py-2 text-sm text-text transition-colors hover:border-accent/60 hover:text-accent"
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
