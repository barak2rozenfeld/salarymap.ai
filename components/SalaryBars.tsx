"use client";

import { motion } from "framer-motion";
import { flagUrl, formatUsd, type Point } from "@/lib/data";

export default function SalaryBars({ points }: { points: Point[] }) {
  const max = Math.max(...points.map((p) => p.salary), 1);

  return (
    <div className="flex h-[460px] w-full flex-col gap-1.5 overflow-y-auto scroll-thin pr-1 sm:h-[520px]">
      {points.map((p, i) => {
        const pct = (p.salary / max) * 100;
        const top = i === 0;
        return (
          <div key={p.code} className="group flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-white/5">
            <span className="w-5 shrink-0 text-right text-xs font-semibold tabular text-text-muted">{i + 1}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={flagUrl(p.code)} alt="" width={28} height={20} className="flag-chip h-5 w-7 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-medium text-text">{p.name}</span>
                <span className={`tabular shrink-0 text-sm font-bold ${top ? "text-accent" : "text-text"}`}>
                  {formatUsd(p.salary)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, delay: 0.05 * i, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full"
                  style={{
                    background: top
                      ? "linear-gradient(90deg,#34e3b0,#7dd3fc)"
                      : "linear-gradient(90deg,rgba(52,227,176,0.7),rgba(125,211,252,0.5))",
                  }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
