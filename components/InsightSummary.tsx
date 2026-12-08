"use client";

import type { Metric, Point } from "@/lib/data";

function money(n: number) {
  return `$${n.toLocaleString()}`;
}

export default function InsightSummary({
  occupation,
  points,
  metric,
}: {
  occupation: string;
  points: Point[];
  metric: Metric;
}) {
  if (!points.length) return null;
  const sorted = [...points].sort((a, b) => b.salary - a.salary);
  const top = sorted[0];
  const bottom = sorted[sorted.length - 1];
  const avg = Math.round(points.reduce((s, p) => s + p.salary, 0) / points.length);
  const maxSalary = top.salary;
  // "best overall" = balances high pay with the selected metric
  const best = [...points].sort(
    (a, b) => b.salary / maxSalary + b.x / 100 - (a.salary / maxSalary + a.x / 100),
  )[0];
  const spread = Math.round((top.salary / Math.max(bottom.salary, 1)) * 10) / 10;

  return (
    <div className="mt-6 rounded-2xl border border-border bg-surface/50 p-4 text-sm leading-relaxed text-text-muted sm:p-5">
      <p>
        A <span className="font-semibold text-text">{occupation}</span> earns the most
        in <span className="font-semibold text-text">{top.name}</span> (
        <span className="tabular text-accent">{money(top.salary)}</span>) and the least in{" "}
        <span className="font-semibold text-text">{bottom.name}</span> (
        <span className="tabular">{money(bottom.salary)}</span>) — a{" "}
        <span className="font-semibold text-text">{spread}×</span> gap across these{" "}
        {points.length} countries, with an illustrative average of{" "}
        <span className="tabular">{money(avg)}</span>.
      </p>
      <p className="mt-2">
        Balancing pay with <span className="lowercase">{metric.label}</span>,{" "}
        <span className="font-semibold text-accent">{best.name}</span> stands out as a
        strong overall choice.
      </p>
    </div>
  );
}
