"use client";

import type { Point } from "@/lib/data";
import { useI18n } from "./LocaleProvider";
import { useCurrency } from "./CurrencyProvider";

export default function InsightSummary({
  occupation,
  points,
  metricLabel,
  higherIsBetter = true,
  article = "",
}: {
  occupation: string;
  points: Point[];
  metricLabel: string;
  higherIsBetter?: boolean;
  article?: string;
}) {
  const { t } = useI18n();
  const { fmt: money } = useCurrency();
  if (!points.length) return null;
  const sorted = [...points].sort((a, b) => b.salary - a.salary);
  const top = sorted[0];
  const bottom = sorted[sorted.length - 1];
  const avg = Math.round(points.reduce((s, p) => s + p.salary, 0) / points.length);
  const maxSalary = top.salary;
  // "best overall" = balances high pay with the selected metric. When a lower
  // x is better (e.g. cost of living) we reward the cheaper side instead.
  const good = (x: number) => (higherIsBetter ? x / 100 : 1 - x / 100);
  const best = [...points].sort(
    (a, b) => b.salary / maxSalary + good(b.x) - (a.salary / maxSalary + good(a.x)),
  )[0];
  const spread = Math.round((top.salary / Math.max(bottom.salary, 1)) * 10) / 10;

  return (
    <div className="mt-6 rounded-2xl border border-border bg-surface/50 p-4 text-sm leading-relaxed text-text-muted sm:p-5">
      <p>
        {t("insight.topBottom", {
          article,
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
