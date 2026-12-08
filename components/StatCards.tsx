"use client";

import { motion } from "framer-motion";
import { flagUrl, formatUsd, type KeyStats } from "@/lib/data";
import { useI18n } from "./LocaleProvider";

export default function StatCards({ stats }: { stats: KeyStats | null }) {
  const { t } = useI18n();
  if (!stats) return null;

  type Card = {
    key: string;
    label: string;
    value: string;
    row?: { code: string; name: string };
    accent?: boolean;
  };
  const cards: Card[] = [
    { key: "highest", label: t("stats.highest"), row: stats.highest, value: formatUsd(stats.highest.gross), accent: true },
    { key: "bestValue", label: t("stats.bestValue"), row: stats.bestValue, value: formatUsd(stats.bestValue.adjusted) },
    { key: "average", label: t("stats.average"), value: formatUsd(stats.average) },
    { key: "lowest", label: t("stats.lowest"), row: stats.lowest, value: formatUsd(stats.lowest.gross) },
  ];

  return (
    <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {cards.map((c, i) => (
        <motion.div
          key={c.key}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: i * 0.05 }}
          className={`rounded-2xl border p-3 ${
            c.accent ? "border-accent/40 bg-accent/10" : "border-border bg-surface/60"
          }`}
        >
          <div className="text-[10px] uppercase tracking-[0.14em] text-text-muted">{c.label}</div>
          <div className={`mt-1 text-lg font-bold tabular sm:text-xl ${c.accent ? "text-accent" : "text-text"}`}>
            {c.value}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-text-muted">
            {c.row ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={flagUrl(c.row.code)} alt="" width={18} height={13} className="flag-chip h-[13px] w-[18px]" />
                <span className="truncate">{c.row.name}</span>
              </>
            ) : (
              <span>{t("stats.perYear")}</span>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
