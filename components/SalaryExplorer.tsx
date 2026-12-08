"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import Dropdown from "./Dropdown";
import ScatterChart from "./ScatterChart";
import AdSlot from "./AdSlot";
import {
  METRICS,
  OCCUPATIONS,
  buildPoints,
  type MetricId,
} from "@/lib/data";

export default function SalaryExplorer() {
  const [occId, setOccId] = useState("software-engineer");
  const [metricId, setMetricId] = useState<MetricId>("quality-of-life");

  const occ = OCCUPATIONS.find((o) => o.id === occId)!;
  const metric = METRICS.find((m) => m.id === metricId)!;
  const points = useMemo(() => buildPoints(occId, metric), [occId, metric]);

  const quickPicks = OCCUPATIONS.filter((o) => o.id !== occId).slice(0, 4);

  return (
    <section className="rounded-3xl border border-border bg-surface/60 p-5 shadow-2xl shadow-black/40 backdrop-blur-sm sm:p-7">
      {/* top ad */}
      <AdSlot className="mb-6" />

      {/* title as a human question */}
      <header className="mb-2 text-right sm:mb-3">
        <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-[32px]">
          <span className="text-text-muted">Where should a </span>
          <motion.span
            key={occId}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="text-accent"
          >
            {occ.label.toLowerCase()}
          </motion.span>
          <span className="text-text"> live?</span>
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Salary vs. {metric.label} · Illustrative data
        </p>
      </header>

      {/* the hero chart */}
      <ScatterChart points={points} metric={metric} />

      {/* controls */}
      <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Dropdown
          caption="Compare by"
          value={metricId}
          options={METRICS.map((m) => ({ id: m.id, label: m.label }))}
          onChange={(id) => setMetricId(id as MetricId)}
        />
        <Dropdown
          caption="Occupation"
          value={occId}
          options={OCCUPATIONS}
          onChange={setOccId}
        />
      </div>

      {/* bottom ad */}
      <AdSlot className="mt-6" />

      {/* internal links — gold for SEO */}
      <div className="mt-6">
        <p className="mb-3 text-sm font-medium text-text-muted">
          Explore other professions
        </p>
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
