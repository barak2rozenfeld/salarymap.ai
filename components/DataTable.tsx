"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { flagUrl, type TableRow } from "@/lib/data";
import type { Period } from "@/lib/currency";
import { useI18n } from "./LocaleProvider";
import { useCurrency } from "./CurrencyProvider";

const GROSS_KEY: Record<Period, string> = {
  year: "table.gross",
  month: "table.grossMonth",
  week: "table.grossWeek",
};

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
  const { fmt, fmtReal, ready, period: chosen } = useCurrency();
  const period: Period = ready ? chosen : "year";
  const [open, setOpen] = useState(false);
  if (!rows.length) return null;

  return (
    <section className="mt-6">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="full-breakdown"
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-surface/50 px-4 py-3 text-start transition-colors hover:border-accent/50"
      >
        <span className="flex items-center gap-2.5">
          <span className="text-sm font-semibold tracking-wide text-text">{t("table.title")}</span>
          <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent">{rows.length}</span>
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-text-muted"
          aria-hidden
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="full-breakdown"
            key="breakdown"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-3 overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="bg-surface-2 text-start text-[11px] uppercase tracking-[0.1em] text-text-muted">
              <th className="px-3 py-2.5 text-start font-medium">{t("table.rank")}</th>
              <th className="px-3 py-2.5 text-start font-medium">{t("table.country")}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t(GROSS_KEY[period])}</th>
              <th className="px-3 py-2.5 text-end font-medium">{t(period === "year" ? "table.monthly" : "table.gross")}</th>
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
                  {fmt(r.gross)}
                </td>
                <td className="px-3 py-2.5 text-end tabular text-text-muted">
                  {fmt(r.gross, period === "year" ? "month" : "year")}
                </td>
                <td className="px-3 py-2.5"><Bar value={r.costOfLiving} tone="cost" /></td>
                <td className="px-3 py-2.5"><Bar value={r.qualityOfLife} tone="quality" /></td>
                <td className="px-3 py-2.5 text-end tabular font-medium text-text">{fmtReal(r.adjusted)}</td>
              </tr>
            ))}
          </tbody>
        </table>
            </div>
            <p className="mt-2 px-1 text-xs leading-relaxed text-text-muted">{t("table.note")}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
