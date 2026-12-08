"use client";

import { formatUsd as money, type Point } from "@/lib/data";
import { useI18n } from "./LocaleProvider";

export default function InsightSummary({
  occupation,
  points,
  metricLabel,
}: {
  occupation: string;
  points: Point[];
  metricLabel: string;
}) {
  const { t } = useI18n();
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
        {t("insight.topBottom", {
          occupation,
          topCountry: top.name,
          topSalary: money(top.salary),
          bottomCountry: bottom.name,
          bottomSalary: money(bottom.salary),
          spread,
          count: points.length,
          avg: money(avg),
        })}
      </p>
      <p className="mt-2">
        {t("insight.balance", { metric: metricLabel.toLowerCase(), bestCountry: best.name })}
      </p>
    </div>
  );
}
