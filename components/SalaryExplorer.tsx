"use client";

import { useMemo, useState } from "react";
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
  METRICS,
  OCCUPATIONS,
  buildPoints,
  buildRanking,
  buildTable,
  keyStats,
  type MetricId,
} from "@/lib/data";

type View = "map" | "ranking";

export default function SalaryExplorer() {
  const { t } = useI18n();
  const [occId, setOccId] = useState("software-engineer");
  const [metricId, setMetricId] = useState<MetricId>("quality-of-life");
  const [view, setView] = useState<View>("map");

  const occ = OCCUPATIONS.find((o) => o.id === occId)!;
  const metric = METRICS.find((m) => m.id === metricId)!;
  const metricLabel = t(`metrics.${metric.id}`);
  const points = useMemo(() => buildPoints(occId, metric), [occId, metric]);
  const ranking = useMemo(() => buildRanking(occId), [occId]);
  const table = useMemo(() => buildTable(occId), [occId]);
  const stats = useMemo(() => keyStats(table), [table]);

  const quickPicks = OCCUPATIONS.filter((o) => o.id !== occId).slice(0, 5);

  return (
    <section className="ring-glow rounded-3xl border border-border bg-surface/50 p-4 shadow-2xl shadow-black/50 backdrop-blur-md sm:p-7">
      <AdSlot className="mb-5" />

      {/* title + view toggle */}
      <header className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-[34px]">
            {view === "map" ? (
              <>
                <span className="text-text-muted">{t("hero.titleBefore")}</span>
                <motion.span key={occId} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }} className="gradient-text">
                  {occ.label.toLowerCase()}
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

      {view === "map" ? <ScatterChart points={points} metric={metric} /> : <SalaryBars points={ranking} />}

      <StatCards stats={stats} />

      <InsightSummary occupation={occ.label} points={points} metricLabel={metricLabel} />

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
