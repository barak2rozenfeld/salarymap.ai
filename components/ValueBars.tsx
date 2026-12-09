"use client";

import { motion } from "framer-motion";
import { flagUrl, type TableRow } from "@/lib/data";
import { useI18n } from "./LocaleProvider";
import { useCurrency } from "./CurrencyProvider";

/**
 * Selectable "Pay vs. cost" view: for each country, compares GROSS salary with
 * its cost-of-living-adjusted REAL value as two animated bars, sorted by real
 * value. A gap badge shows how much further the pay stretches (green) or shrinks
 * (amber) once local prices are taken into account.
 */
export default function ValueBars({ rows }: { rows: TableRow[] }) {
  const { t } = useI18n();
  const { fmtReal } = useCurrency();
  const sorted = [...rows].sort((a, b) => b.adjusted - a.adjusted);
  const max = Math.max(...sorted.flatMap((r) => [r.gross, r.adjusted]), 1);

  return (
    <div className="flex h-[460px] w-full flex-col overflow-hidden sm:h-[520px]">
      {/* legend */}
      <div className="mb-2 flex shrink-0 items-center gap-4 px-2 text-xs text-text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-4 rounded-full" style={{ background: "linear-gradient(90deg,#34e3b0,#7dd3fc)" }} />
          {t("value.real")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-4 rounded-full bg-white/20" />
          {t("value.gross")}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 overflow-y-auto scroll-thin pe-1">
        {sorted.map((r, i) => {
          const gpct = (r.gross / max) * 100;
          const apct = (r.adjusted / max) * 100;
          const diffPct = r.gross > 0 ? Math.round(((r.adjusted - r.gross) / r.gross) * 100) : 0;
          const up = diffPct >= 0;
          const top = i === 0;
          return (
            <div
              key={r.code}
              className="group flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-white/5"
            >
              <span
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular"
                style={top ? { background: "#ffd45e", color: "#0b0e14" } : { color: "var(--text-muted)" }}
              >
                {i + 1}
              </span>
              <div className="relative shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={flagUrl(r.code)}
                  alt=""
                  width={28}
                  height={20}
                  className={`flag-chip h-5 w-7 ${top ? "glow-accent" : ""}`}
                />
                {top && <span className="pointer-events-none absolute -top-2.5 -right-1 text-[13px]">👑</span>}
              </div>

              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm font-medium text-text">{r.name}</span>
                  <span className="flex shrink-0 items-baseline gap-2">
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular ${
                        up ? "bg-accent/15 text-accent" : "bg-amber-400/15 text-amber-300"
                      }`}
                    >
                      {up ? "+" : "−"}
                      {Math.abs(diffPct)}%
                    </span>
                    <span className={`tabular text-sm font-bold ${top ? "text-accent" : "text-text"}`}>
                      {fmtReal(r.adjusted)}
                    </span>
                  </span>
                </div>

                {/* real value bar */}
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${apct}%` }}
                    transition={{ duration: 0.8, delay: 0.04 * i, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full"
                    style={{
                      background: top
                        ? "linear-gradient(90deg,#34e3b0,#7dd3fc)"
                        : "linear-gradient(90deg,rgba(52,227,176,0.75),rgba(125,211,252,0.55))",
                    }}
                  />
                </div>
                {/* gross salary bar (reference) */}
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${gpct}%` }}
                    transition={{ duration: 0.8, delay: 0.04 * i + 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-white/25"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
