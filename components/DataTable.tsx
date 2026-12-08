"use client";

import { flagUrl, formatUsd, type TableRow } from "@/lib/data";
import { useI18n } from "./LocaleProvider";

function Bar({ value, tone }: { value: number; tone: "cost" | "quality" }) {
  const color = tone === "quality" ? "bg-accent/70" : "bg-amber-400/70";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-12 overflow-hidden rounded-full bg-white/8">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
      <span className="tabular text-xs text-text-muted">{value}</span>
    </div>
  );
}

export default function DataTable({ rows }: { rows: TableRow[] }) {
  const { t } = useI18n();
  if (!rows.length) return null;

  return (
    <section className="mt-6">
      <h2 className="mb-3 text-sm font-semibold tracking-wide text-text">{t("table.title")}</h2>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="bg-surface-2 text-start text-[11px] uppercase tracking-[0.1em] text-text-muted">
              <th className="px-3 py-2.5 text-start font-medium">{t("table.rank")}</th>
              <th className="px-3 py-2.5 text-start font-medium">{t("table.country")}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t("table.gross")}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t("table.monthly")}</th>
              <th className="px-3 py-2.5 text-start font-medium">{t("table.cost")}</th>
              <th className="px-3 py-2.5 text-start font-medium">{t("table.quality")}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t("table.adjusted")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={r.code}
                className={`border-t border-border/60 transition-colors hover:bg-white/[0.03] ${
                  i === 0 ? "bg-accent/[0.06]" : ""
                }`}
              >
                <td className="px-3 py-2.5 tabular text-text-muted">{i + 1}</td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={flagUrl(r.code)} alt="" width={22} height={16} className="flag-chip h-4 w-[22px]" />
                    <span className="font-medium text-text">{r.name}</span>
                  </div>
                </td>
                <td className={`px-3 py-2.5 text-end tabular font-semibold ${i === 0 ? "text-accent" : "text-text"}`}>
                  {formatUsd(r.gross)}
                </td>
                <td className="px-3 py-2.5 text-end tabular text-text-muted">{formatUsd(r.monthly)}</td>
                <td className="px-3 py-2.5"><Bar value={r.costOfLiving} tone="cost" /></td>
                <td className="px-3 py-2.5"><Bar value={r.qualityOfLife} tone="quality" /></td>
                <td className="px-3 py-2.5 text-end tabular font-medium text-text">{formatUsd(r.adjusted)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 px-1 text-xs leading-relaxed text-text-muted">{t("table.note")}</p>
    </section>
  );
}
