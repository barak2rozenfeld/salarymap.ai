"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { scaleLinear } from "d3-scale";
import { AnimatePresence, motion } from "framer-motion";
import { flagUrl, type Metric, type Point } from "@/lib/data";

type Placed = Point & { px: number; py: number };

// Resolve overlaps: push apart flags closer than the min distance, while gently
// pulling each back toward its true data position. Keeps meaning + readability.
function resolve(
  pts: { code: string; name: string; salary: number; x: number; ox: number; oy: number }[],
  r: number,
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
): Placed[] {
  const min = 2 * r + 4;
  const n = pts.map((p) => ({ ...p, px: p.ox, py: p.oy }));
  for (let it = 0; it < 80; it++) {
    for (let i = 0; i < n.length; i++) {
      for (let j = i + 1; j < n.length; j++) {
        const dx = n[j].px - n[i].px;
        const dy = n[j].py - n[i].py;
        const d = Math.hypot(dx, dy) || 0.01;
        if (d < min) {
          const push = (min - d) / 2;
          const ux = dx / d;
          const uy = dy / d;
          n[i].px -= ux * push;
          n[i].py -= uy * push;
          n[j].px += ux * push;
          n[j].py += uy * push;
        }
      }
    }
    for (const p of n) {
      p.px += (p.ox - p.px) * 0.03; // weak anchor to true position
      p.py += (p.oy - p.py) * 0.03;
      p.px = Math.max(bounds.minX, Math.min(bounds.maxX, p.px));
      p.py = Math.max(bounds.minY, Math.min(bounds.maxY, p.py));
    }
  }
  return n.map(({ ox: _ox, oy: _oy, ...rest }) => rest);
}

function niceMax(v: number) {
  const step = v > 180000 ? 60000 : v > 120000 ? 30000 : v > 60000 ? 25000 : 10000;
  return Math.ceil(v / step) * step;
}
function fmtMoney(n: number) {
  return n >= 1000 ? `$${Math.round(n / 1000)}K` : `$${n}`;
}

export default function ScatterChart({ points, metric }: { points: Point[]; metric: Metric }) {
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
  const m = { top: 24, right: 22, bottom: 20, left: 50 };
  const iw = Math.max(10, w - m.left - m.right);
  const ih = Math.max(10, h - m.top - m.bottom);
  const r = compact ? 11 : 13;

  const maxSalary = niceMax(Math.max(...points.map((p) => p.salary), 1));
  const x = scaleLinear().domain([0, 100]).range([m.left, m.left + iw]);
  const y = scaleLinear().domain([0, maxSalary]).range([m.top + ih, m.top]);
  const midX = x(50);
  const midY = y(maxSalary / 2);
  const yTicks = [0, maxSalary / 2, maxSalary];
  const ease = "cubic-bezier(0.34, 1.4, 0.5, 1)";

  const placed = useMemo(
    () =>
      resolve(
        points.map((p) => ({ ...p, ox: x(p.x), oy: y(p.salary) })),
        r,
        { minX: m.left + r, maxX: m.left + iw - r, minY: m.top + r, maxY: m.top + ih - r },
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [points, w, h, r, maxSalary],
  );
  const hovered = placed.find((p) => p.code === hover) ?? null;

  return (
    <div ref={wrapRef} className="relative h-[460px] w-full select-none sm:h-[520px]">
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
        </defs>

        {/* quadrant tints */}
        <rect x={midX} y={m.top} width={m.left + iw - midX} height={midY - m.top} fill="url(#quadGood)" rx={6} />
        <rect x={m.left} y={m.top} width={midX - m.left} height={midY - m.top} fill="url(#quadBad)" rx={6} />
        <rect x={m.left} y={midY} width={midX - m.left} height={m.top + ih - midY} fill="url(#quadBad)" opacity={0.4} rx={6} />

        {/* "best" badge in the winning quadrant */}
        <text x={m.left + iw - 8} y={m.top + 16} textAnchor="end" fontSize={10} fontWeight={700}
          fill="#34e3b0" opacity={0.55} letterSpacing={1}>
          HIGH PAY · GREAT LIFE
        </text>

        {/* dashed cross lines */}
        <line x1={m.left} x2={m.left + iw} y1={midY} y2={midY} stroke="var(--border)" strokeDasharray="3 6" />
        <line x1={midX} x2={midX} y1={m.top} y2={m.top + ih} stroke="var(--border)" strokeDasharray="3 6" />

        {/* y axis labels */}
        {yTicks.map((t) => (
          <text key={t} x={m.left - 12} y={y(t) + 4} textAnchor="end" className="tabular" fill="var(--text-muted)" fontSize={12}>
            {fmtMoney(t)}
          </text>
        ))}

        {/* points — circular flag avatars */}
        {placed.map((p, i) => {
          const cx = p.px;
          const cy = p.py;
          const isHover = hover === p.code;
          const rr = isHover ? r + 3 : r;
          const labelRight = cx < m.left + iw * 0.7;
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
                stroke={isHover ? "#34e3b0" : "rgba(255,255,255,0.35)"}
                strokeWidth={isHover ? 2.5 : 1.5}
                style={{ transition: "all 0.18s ease" }}
              />
              {isHover && (
                <text
                  x={labelRight ? rr + 8 : -rr - 8}
                  y={4}
                  textAnchor={labelRight ? "start" : "end"}
                  fontSize={13}
                  fontWeight={700}
                  fill="var(--text)"
                  style={{ pointerEvents: "none", paintOrder: "stroke" }}
                  stroke="var(--bg)"
                  strokeWidth={3}
                >
                  {p.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="pointer-events-none absolute bottom-[-8px] left-0 right-0 text-center text-xs font-semibold tracking-[0.18em] text-text-muted">
        {metric.axisLabel}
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
              <span className="text-text-muted">Salary</span>
              <span className="tabular font-bold text-accent">${hovered.salary.toLocaleString()}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs">
              <span className="text-text-muted">{metric.label}</span>
              <span className="tabular font-medium text-text">{Math.round(hovered.x)}/100</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
