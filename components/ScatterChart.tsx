"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { scaleLinear } from "d3-scale";
import { AnimatePresence, motion } from "framer-motion";
import { flagUrl, type Metric, type Point } from "@/lib/data";
import { useCurrency } from "./CurrencyProvider";
import { useI18n } from "./LocaleProvider";

type Placed = Point & {
  px: number;
  py: number;
  labelRight: boolean;
  hw: number; // half-width of flag+label box (for layout)
};

// Label-aware overlap resolver. Each node is an axis-aligned box covering its
// flag AND its country-name label; boxes are pushed apart (least-penetration
// axis) while gently anchored to the true data position, so names never collide.
function resolve(
  pts: { code: string; name: string; salary: number; x: number; ox: number; oy: number }[],
  r: number,
  labeled: Set<string>,
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
): Placed[] {
  const gap = 7;
  const fontW = 6.4; // approx px per char at 12px
  const n = pts.map((p) => {
    const hasLabel = labeled.has(p.code);
    // Labeled points reserve room for their name; bare flags just get a little
    // horizontal breathing room so dense clusters stay legible.
    const padX = hasLabel ? 0 : 5;
    const halfH = r + (hasLabel ? 7 : 3);
    const labelRight = p.ox < (bounds.minX + bounds.maxX) / 2 + 20;
    const labelW = hasLabel ? p.name.length * fontW + 6 : 0;
    // box relative to center: flag radius both sides + label on one side
    const extendRight = (labelRight ? r + gap + labelW : r) + padX;
    const extendLeft = (labelRight ? r : r + gap + labelW) + padX;
    return { ...p, px: p.ox, py: p.oy, labelRight, extendLeft, extendRight, halfH };
  });

  const cx = (p: (typeof n)[number]) => p.px + (p.extendRight - p.extendLeft) / 2;
  const hw = (p: (typeof n)[number]) => (p.extendLeft + p.extendRight) / 2;

  for (let it = 0; it < 120; it++) {
    for (let i = 0; i < n.length; i++) {
      for (let j = i + 1; j < n.length; j++) {
        const a = n[i];
        const b = n[j];
        const dx = cx(b) - cx(a);
        const dy = b.py - a.py;
        const ox = hw(a) + hw(b) - Math.abs(dx);
        const oy = a.halfH + b.halfH - Math.abs(dy);
        if (ox > 0 && oy > 0) {
          if (ox < oy) {
            const s = (ox / 2) * (dx >= 0 ? 1 : -1);
            a.px -= s;
            b.px += s;
          } else {
            const s = (oy / 2) * (dy >= 0 ? 1 : -1);
            a.py -= s;
            b.py += s;
          }
        }
      }
    }
    for (const p of n) {
      p.px += (p.ox - p.px) * 0.025;
      p.py += (p.oy - p.py) * 0.025;
      p.px = Math.max(bounds.minX + p.extendLeft, Math.min(bounds.maxX - p.extendRight, p.px));
      p.py = Math.max(bounds.minY, Math.min(bounds.maxY, p.py));
    }
  }
  return n.map((p) => ({
    code: p.code,
    name: p.name,
    salary: p.salary,
    x: p.x,
    px: p.px,
    py: p.py,
    labelRight: p.labelRight,
    hw: hw(p),
  }));
}

/** Round up to a short number (×10^k) so the top and half-way ticks read cleanly. */
function niceCeil(v: number) {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const step = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => s * p >= v) ?? 10;
  return step * p;
}
function niceMax(v: number) {
  const step = v > 180000 ? 60000 : v > 120000 ? 30000 : v > 60000 ? 25000 : 10000;
  return Math.ceil(v / step) * step;
}
export default function ScatterChart({
  points,
  metric,
  youCode,
}: {
  points: Point[];
  metric: Metric;
  youCode?: string | null;
}) {
  const { t } = useI18n();
  const { fmt, fmtCompact, factor } = useCurrency();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 640, h: 480 });
  const [hover, setHover] = useState<string | null>(null);
  const [entered, setEntered] = useState(false);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((e) => {
      const r = e[0].contentRect;
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const t = setTimeout(() => setEntered(true), 80);
    return () => clearTimeout(t);
  }, []);

  const { w, h } = size;
  const compact = w < 520;
  const m = {
    top: 24,
    right: compact ? 14 : 22,
    bottom: 20,
    left: compact ? 40 : 50,
  };
  const iw = Math.max(10, w - m.left - m.right);
  const ih = Math.max(10, h - m.top - m.bottom);
  const r = compact ? 9 : 13;

  const dataMax = Math.max(...points.map((p) => p.salary), 1);
  const maxSalary = factor === 1 ? niceMax(dataMax) : niceCeil(dataMax * factor) / factor;
  // Fit the x-axis to the actual spread of the metric (real-world indices like
  // HDI are tightly clustered), so countries spread across the full width.
  const xsVals = points.length ? points.map((p) => p.x) : [0, 1];
  const xMinData = Math.min(...xsVals);
  const xMaxData = Math.max(...xsVals);
  const xPad = Math.max((xMaxData - xMinData) * 0.14, 3);
  const xDomain: [number, number] = [xMinData - xPad, xMaxData + xPad];
  const x = scaleLinear().domain(xDomain).range([m.left, m.left + iw]);
  const y = scaleLinear().domain([0, maxSalary]).range([m.top + ih, m.top]);
  const midX = x((xDomain[0] + xDomain[1]) / 2);
  const midY = y(maxSalary / 2);
  const yTicks = [0, maxSalary / 2, maxSalary];
  const ease = "cubic-bezier(0.34, 1.4, 0.5, 1)";

  // Featured countries get a permanent label + highlight; everything else is a
  // clean flag that reveals its name on hover/tap. Keeps a dense map readable.
  const goodRight = metric.higherIsBetter;
  const { featured, bestCode } = useMemo(() => {
    if (points.length === 0) return { featured: new Set<string>(), bestCode: "" };
    const sMax = Math.max(...points.map((p) => p.salary));
    const sMin = Math.min(...points.map((p) => p.salary));
    const xMax = Math.max(...points.map((p) => p.x));
    const xMin = Math.min(...points.map((p) => p.x));
    const nz = (a: number, b: number, v: number) => (b > a ? (v - a) / (b - a) : 0);
    const top = points.reduce((a, b) => (b.salary > a.salary ? b : a));
    const low = points.reduce((a, b) => (b.salary < a.salary ? b : a));
    // The notable extreme on the "good" side of the metric.
    const goodX = points.reduce((a, b) =>
      (goodRight ? b.x > a.x : b.x < a.x) ? b : a,
    );
    const score = (p: Point) =>
      nz(sMin, sMax, p.salary) + (goodRight ? nz(xMin, xMax, p.x) : 1 - nz(xMin, xMax, p.x));
    const best = points.reduce((a, b) => (score(b) > score(a) ? b : a));
    // On small sets (e.g. a single region), label everyone; otherwise the
    // standouts only (keeps a dense map readable). Compact never auto-labels.
    if (compact) return { featured: new Set<string>(), bestCode: best.code };
    if (points.length <= 8)
      return { featured: new Set(points.map((p) => p.code)), bestCode: best.code };
    return {
      featured: new Set([top.code, low.code, goodX.code, best.code]),
      bestCode: best.code,
    };
  }, [points, compact, goodRight]);

  // Labels to reserve room for: the auto-featured standouts + the visitor's
  // own country (always labelled, even on mobile).
  const labeledSet = useMemo(() => {
    const s = new Set(featured);
    if (youCode && points.some((p) => p.code === youCode)) s.add(youCode);
    return s;
  }, [featured, youCode, points]);

  const placed = useMemo(
    () =>
      resolve(
        points.map((p) => ({ ...p, ox: x(p.x), oy: y(p.salary) })),
        r,
        labeledSet,
        { minX: m.left, maxX: m.left + iw, minY: m.top + r, maxY: m.top + ih - r },
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [points, w, h, r, compact, maxSalary, labeledSet],
  );
  const hovered = placed.find((p) => p.code === hover) ?? null;

  // Least-squares trend line (salary vs metric) — tells the overall story.
  const trend = useMemo(() => {
    if (points.length < 4) return null;
    const n = points.length;
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (const p of points) {
      sx += p.x; sy += p.salary; sxx += p.x * p.x; sxy += p.x * p.salary;
    }
    const denom = n * sxx - sx * sx;
    if (Math.abs(denom) < 1e-6) return null;
    const slope = (n * sxy - sx * sy) / denom;
    const intercept = (sy - slope * sx) / n;
    return {
      x1: x(xDomain[0]),
      y1: y(intercept + slope * xDomain[0]),
      x2: x(xDomain[1]),
      y2: y(intercept + slope * xDomain[1]),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, w, h, maxSalary]);
  const trendKey = `${metric.id}:${points.length}:${Math.round(points.reduce((s, p) => s + p.salary, 0))}`;

  return (
    <div ref={wrapRef} className="relative h-[580px] w-full select-none sm:h-[540px]">
      <svg width={w} height={h} className="overflow-visible">
        <defs>
          <linearGradient id="quadGood" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#34e3b0" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#34e3b0" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id="quadBad" x1="1" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#e3627a" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#e3627a" stopOpacity="0.14" />
          </linearGradient>
          <filter id="softGlow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="trendGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#34e3b0" stopOpacity="0" />
            <stop offset="35%" stopColor="#34e3b0" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#7cf3d2" stopOpacity="0.9" />
          </linearGradient>
          <clipPath id="plotClip">
            <rect x={m.left} y={m.top} width={iw} height={ih} />
          </clipPath>
        </defs>

        {/* quadrant tints — the "good" side flips when lower x is better (e.g. cost of living) */}
        <rect x={goodRight ? midX : m.left} y={m.top} width={goodRight ? m.left + iw - midX : midX - m.left} height={midY - m.top} fill="url(#quadGood)" rx={6} />
        <rect x={goodRight ? m.left : midX} y={m.top} width={goodRight ? midX - m.left : m.left + iw - midX} height={midY - m.top} fill="url(#quadBad)" rx={6} />
        <rect x={goodRight ? m.left : midX} y={midY} width={goodRight ? midX - m.left : m.left + iw - midX} height={m.top + ih - midY} fill="url(#quadBad)" opacity={0.4} rx={6} />

        {/* "best" badge in the winning quadrant */}
        <text x={goodRight ? m.left + iw - 8 : m.left + 8} y={m.top + 16} textAnchor={goodRight ? "end" : "start"} fontSize={10} fontWeight={700}
          fill="#34e3b0" opacity={0.55} letterSpacing={1}>
          {t(`quadrant.${metric.id}`)}
        </text>

        {/* dashed cross lines */}
        <line x1={m.left} x2={m.left + iw} y1={midY} y2={midY} stroke="var(--border)" strokeDasharray="3 6" />
        <line x1={midX} x2={midX} y1={m.top} y2={m.top + ih} stroke="var(--border)" strokeDasharray="3 6" />

        {/* animated trend line (salary vs metric), clipped to the plot area */}
        {trend && (
          <g clipPath="url(#plotClip)">
            <line
              key={trendKey}
              className="trend-draw"
              x1={trend.x1}
              y1={trend.y1}
              x2={trend.x2}
              y2={trend.y2}
              pathLength={1}
              stroke="url(#trendGrad)"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* y axis labels */}
        {yTicks.map((t) => (
          <text
            key={t}
            x={m.left - (compact ? 6 : 12)}
            y={y(t) + 4}
            textAnchor="end"
            className="tabular"
            fill="var(--text-muted)"
            fontSize={compact ? 10 : 12}
          >
            {compact ? fmtCompact(t).replace("$", "") : fmtCompact(t)}
          </text>
        ))}

        {/* points: circular flag avatars */}
        {placed.map((p, i) => {
          const cx = p.px;
          const cy = p.py;
          const isHover = hover === p.code;
          const isFeatured = featured.has(p.code);
          const isBest = p.code === bestCode;
          const isYou = p.code === youCode;
          const showLabel = isYou || isHover || (!compact && isFeatured);
          const rr = isHover ? r + 3 : isYou || isFeatured ? r + 1 : r;
          const labelRight = p.labelRight;
          const delay = entered ? 0 : 0.1 + i * 0.03;
          const cid = `clip-${p.code}`;
          return (
            <g
              key={p.code}
              style={{
                transform: `translate(${cx}px, ${cy}px)`,
                transitionProperty: "transform, opacity",
                transitionDuration: "0.6s, 0.5s",
                transitionTimingFunction: ease,
                transitionDelay: `0s, ${delay}s`,
                opacity: entered ? 1 : 0,
                cursor: "pointer",
              }}
              onMouseEnter={() => setHover(p.code)}
              onMouseLeave={() => setHover(null)}
              onClick={() => setHover((c) => (c === p.code ? null : p.code))}
            >
              <clipPath id={cid}>
                <circle r={rr} />
              </clipPath>
              {/* pulsing halo on the best overall country */}
              {isBest && !isHover && (
                <>
                  <circle r={rr + 3} className="scatter-pulse" fill="none" stroke="#34e3b0" strokeWidth={2} />
                  <circle r={rr + 3} fill="#34e3b0" opacity={0.12} filter="url(#softGlow)" />
                </>
              )}
              {/* soft gold glow marking the visitor's own country */}
              {isYou && !isHover && (
                <circle r={rr + 5} fill="#ffd45e" opacity={0.18} filter="url(#softGlow)" />
              )}
              {isHover && <circle r={rr + 7} fill="#34e3b0" opacity={0.2} filter="url(#softGlow)" />}
              <image
                href={flagUrl(p.code)}
                x={-rr}
                y={-rr}
                width={rr * 2}
                height={rr * 2}
                clipPath={`url(#${cid})`}
                preserveAspectRatio="xMidYMid slice"
                style={{ transition: "all 0.18s ease" }}
              />
              <circle
                r={rr}
                fill="none"
                stroke={
                  isYou
                    ? "#ffd45e"
                    : isHover || isBest
                      ? "#34e3b0"
                      : isFeatured
                        ? "rgba(255,255,255,0.7)"
                        : "rgba(255,255,255,0.35)"
                }
                strokeWidth={isHover ? 2.5 : isYou ? 2.5 : isFeatured ? 2 : 1.5}
                style={{ transition: "all 0.18s ease" }}
              />
              {/* pin above the visitor's own country */}
              {isYou && (
                <text
                  y={-rr - 5}
                  textAnchor="middle"
                  fontSize={13}
                  style={{ pointerEvents: "none" }}
                >
                  📍
                </text>
              )}
              {showLabel && (
                <text
                  x={labelRight ? rr + 7 : -rr - 7}
                  y={4}
                  textAnchor={labelRight ? "start" : "end"}
                  fontSize={12.5}
                  fontWeight={isHover || isFeatured || isYou ? 700 : 500}
                  fill={isHover ? "#eafff8" : isYou ? "#ffd45e" : isBest ? "#34e3b0" : "var(--text)"}
                  opacity={1}
                  style={{ pointerEvents: "none", paintOrder: "stroke" }}
                  stroke="var(--bg)"
                  strokeWidth={3.5}
                >
                  {p.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="pointer-events-none absolute bottom-[-8px] left-0 right-0 text-center text-xs font-semibold tracking-[0.18em] text-text-muted">
        {t(`axis.${metric.id}`)}
      </div>

      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="glow-accent pointer-events-none absolute z-10 w-48 rounded-2xl border border-accent/30 bg-surface-2/95 p-3 backdrop-blur"
            style={{
              left: Math.min(Math.max(x(hovered.x) - 96, 4), Math.max(4, w - 196)),
              top: Math.max(y(hovered.salary) - 104, 4),
            }}
          >
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={flagUrl(hovered.code)} alt="" width={22} height={16} className="flag-chip h-4 w-[22px]" />
              <span className="text-sm font-semibold text-text">{hovered.name}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-text-muted">{t("chart.salary")}</span>
              <span className="tabular font-bold text-accent">{fmt(hovered.salary)}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs">
              <span className="text-text-muted">{t(`metrics.${metric.id}`)}</span>
              <span className="tabular font-medium text-text">{Math.round(hovered.x)}/100</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
