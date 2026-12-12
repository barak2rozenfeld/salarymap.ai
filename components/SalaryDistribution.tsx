import Money from "./Money";
import type { Spread } from "@/lib/data";

/**
 * Illustrative pay-range bar for one role in one country.
 *
 * The spread is the real US BLS OEWS percentile shape scaled to the country's
 * modelled median — so it shows typical within-role variation, not a locally
 * measured distribution. That caveat is stated in the footnote and must stay.
 */
export default function SalaryDistribution({
  dist,
  title = "Estimated pay range",
  caption,
  note = "Range modelled from US BLS occupational percentiles scaled to the local median — illustrative of typical within-role variation, not locally measured.",
}: {
  dist: Spread;
  title?: string;
  caption?: string;
  note?: string;
}) {
  const span = dist.p90 - dist.p10 || 1;
  const pos = (v: number) => ((v - dist.p10) / span) * 100;
  const iqrLeft = pos(dist.p25);
  const iqrWidth = pos(dist.p75) - iqrLeft;
  const mid = pos(dist.p50);

  return (
    <section className="rounded-2xl border border-border bg-surface/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-accent">{title}</h2>
        {caption && <span className="text-xs text-text-muted">{caption}</span>}
      </div>

      {/* range track */}
      <div className="relative mt-6 h-8" aria-hidden>
        {/* full p10–p90 track */}
        <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-border/70" />
        {/* interquartile (p25–p75) band */}
        <div
          className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-gradient-to-r from-accent to-sky-400"
          style={{ left: `${iqrLeft}%`, width: `${iqrWidth}%` }}
        />
        {/* whisker end caps */}
        <div className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded bg-text-muted/60" />
        <div className="absolute right-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded bg-text-muted/60" />
        {/* median marker */}
        <div
          className="absolute top-1/2 h-7 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent"
          style={{ left: `${mid}%`, boxShadow: "0 0 0 2px var(--bg), 0 0 16px rgba(52,227,176,0.8)" }}
        />
      </div>

      {/* readouts */}
      <div className="mt-3 flex items-end justify-between gap-2 text-xs">
        <div className="text-start">
          <div className="text-text-muted/70">10th pct</div>
          <div className="tabular font-medium text-text"><Money usd={dist.p10} period="year" /></div>
        </div>
        <div className="text-center">
          <div className="text-text-muted/70">Median</div>
          <div className="tabular text-sm font-bold text-accent"><Money usd={dist.p50} period="year" /></div>
        </div>
        <div className="text-end">
          <div className="text-text-muted/70">90th pct</div>
          <div className="tabular font-medium text-text"><Money usd={dist.p90} period="year" /></div>
        </div>
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-text-muted/70">{note}</p>
    </section>
  );
}
