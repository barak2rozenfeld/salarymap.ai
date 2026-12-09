import { flagUrl } from "@/lib/data";

/** Circular flag avatar (server component — plain <img> for static HTML). */
export function Flag({ code, size = 24 }: { code: string; size?: number }) {
  const w = size <= 24 ? 40 : 80;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={flagUrl(code, w)}
      alt=""
      aria-hidden
      width={size}
      height={size}
      loading="lazy"
      className="flag-chip inline-block shrink-0"
      style={{ width: size, height: size }}
    />
  );
}

export type Stat = { label: string; value: React.ReactNode; sub?: string; highlight?: boolean };

/** Responsive grid of key-stat cards used on profession & country pages. */
export function StatCards({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((s) => (
        <div
          key={s.label}
          className={`rounded-2xl border p-4 ${
            s.highlight
              ? "border-accent/40 bg-accent/5 glow-accent"
              : "border-border bg-surface/50"
          }`}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">
            {s.label}
          </div>
          <div className="mt-1 text-xl font-bold tabular text-text">{s.value}</div>
          {s.sub && <div className="mt-0.5 text-xs text-text-muted">{s.sub}</div>}
        </div>
      ))}
    </div>
  );
}
