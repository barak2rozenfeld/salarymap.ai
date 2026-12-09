"use client";

import { motion } from "framer-motion";
import { flagUrl, type KeyStats } from "@/lib/data";
import CountUp from "./CountUp";
import { useI18n } from "./LocaleProvider";
import { useCurrency } from "./CurrencyProvider";
import type { Period } from "@/lib/currency";

const PER_KEY: Record<Period, string> = {
  year: "stats.perYear",
  month: "stats.perMonth",
  week: "stats.perWeek",
};

const ICONS: Record<string, React.ReactNode> = {
  highest: (
    <path d="M4 18L10 12l4 4 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  ),
  bestValue: (
    <path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5L12 3z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  ),
  average: (
    <path d="M4 15c3 0 3-6 6-6s3 6 6 6 3-6 4-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  ),
  lowest: (
    <path d="M4 6l6 6 4-4 6 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  ),
};

export default function StatCards({ stats }: { stats: KeyStats | null }) {
  const { t } = useI18n();
  const { fmt, fmtReal, period, ready } = useCurrency();
  if (!stats) return null;

  type Card = {
    key: string;
    label: string;
    value: number;
    row?: { code: string; name: string };
    accent?: boolean;
    real?: boolean;
  };
  const cards: Card[] = [
    { key: "highest", label: t("stats.highest"), row: stats.highest, value: stats.highest.gross, accent: true },
    { key: "bestValue", label: t("stats.bestValue"), row: stats.bestValue, value: stats.bestValue.adjusted, real: true },
    { key: "average", label: t("stats.average"), value: stats.average },
    { key: "lowest", label: t("stats.lowest"), row: stats.lowest, value: stats.lowest.gross },
  ];

  return (
    <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
      {cards.map((c, i) => (
        <motion.div
          key={c.key}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
          className={`lift group relative overflow-hidden rounded-2xl border p-3 sm:p-3.5 ${
            c.accent
              ? "glow-pulse border-accent/50 bg-accent/10"
              : "border-border bg-surface/70 hover:border-accent/35 hover:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.8)]"
          }`}
        >
          {/* glow sweep on hover */}
          <span className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-br from-accent/0 via-accent/0 to-accent/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <div className="relative flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.14em] text-text-muted">{c.label}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              className={c.accent ? "text-accent" : "text-text-muted group-hover:text-accent"} aria-hidden>
              {ICONS[c.key]}
            </svg>
          </div>
          <div className={`relative mt-1 text-lg font-bold tabular sm:text-xl ${c.accent ? "text-accent" : "text-text"}`}>
            <CountUp value={c.value} format={c.real ? fmtReal : fmt} />
          </div>
          <div className="relative mt-1 flex items-center gap-1.5 text-xs text-text-muted">
            {c.row ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={flagUrl(c.row.code)} alt="" width={18} height={13} className="flag-chip h-[13px] w-[18px]" />
                <span className="truncate">{c.row.name}</span>
              </>
            ) : (
              <span>{t(PER_KEY[ready ? period : "year"])}</span>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
