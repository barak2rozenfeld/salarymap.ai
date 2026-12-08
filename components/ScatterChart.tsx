"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { scaleLinear } from "d3-scale";
import { AnimatePresence, motion } from "framer-motion";
import type { Metric, Point } from "@/lib/data";

function niceMax(v: number) {
  const step = v > 180000 ? 60000 : v > 120000 ? 30000 : 25000;
  return Math.ceil(v / step) * step;
}

function fmtMoney(n: number) {
  if (n >= 1000) return `$${Math.round(n / 1000)}K`;
  return `$${n}`;
}

export default function ScatterChart({
  points,
  metric,
}: {
  points: Point[];
  metric: Metric;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 640, h: 460 });
  const [hover, setHover] = useState<string | null>(null);
  const [entered, setEntered] = useState(false);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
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
  const m = { top: 22, right: 20, bottom: 18, left: 52 };
  const iw = Math.max(10, w - m.left - m.right);
  const ih = Math.max(10, h - m.top - m.bottom);

  const maxSalary = niceMax(Math.max(...points.map((p) => p.salary), 1));
  const x = scaleLinear().domain([0, 100]).range([m.left, m.left + iw]);
  const y = scaleLinear().domain([0, maxSalary]).range([m.top + ih, m.top]);

  const midX = x(50);
  const midY = y(maxSalary / 2);
  const yTicks = [0, maxSalary / 2, maxSalary];
  const hovered = points.find((p) => p.code === hover) ?? null;
  const compact = w < 520; // narrow screens → show country code only

  const ease = "cubic-bezier(0.34, 1.56, 0.64, 1)"; // spring-ish

  return (
    <div
      ref={wrapRef}
      className="relative h-[440px] w-full select-none sm:h-[500px]"
    >
      <svg width={w} height={h} className="overflow-visible">
        {/* quadrant tints */}
        <rect x={m.left} y={m.top} width={midX - m.left} height={midY - m.top} fill="var(--quad-bad)" />
        <rect x={midX} y={m.top} width={m.left + iw - midX} height={midY - m.top} fill="var(--quad-good)" />
        <rect x={m.left} y={midY} width={midX - m.left} height={m.top + ih - midY} fill="var(--quad-bad)" opacity={0.5} />

        {/* dashed cross lines */}
        <line x1={m.left} x2={m.left + iw} y1={midY} y2={midY} stroke="var(--border)" strokeDasharray="4 6" />
        <line x1={midX} x2={midX} y1={m.top} y2={m.top + ih} stroke="var(--border)" strokeDasharray="4 6" />

        {/* y axis labels */}
        {yTicks.map((t) => (
          <text key={t} x={m.left - 12} y={y(t) + 4} textAnchor="end" className="tabular" fill="var(--text-muted)" fontSize={12}>
            {fmtMoney(t)}
          </text>
        ))}

        {/* points */}
        {points.map((p, i) => {
          const cx = x(p.x);
          const cy = y(p.salary);
          const isHover = hover === p.code;
          const labelRight = cx < m.left + iw * 0.72;
          const delay = entered ? 0 : 0.12 + i * 0.035;
          return (
            <g
              key={p.code}
              style={{
                transform: `translate(${cx}px, ${cy}px)`,
                transition: `transform 0.55s ${ease}`,
                opacity: entered ? 1 : 0,
                transitionProperty: "transform, opacity",
                transitionDuration: `0.55s, 0.45s`,
                transitionDelay: `0s, ${delay}s`,
                cursor: "pointer",
              }}
              onMouseEnter={() => setHover(p.code)}
              onMouseLeave={() => setHover(null)}
              onClick={() => setHover((c) => (c === p.code ? null : p.code))}
            >
              {isHover && <circle r={16} fill="var(--accent)" opacity={0.18} />}
              <circle
                r={isHover ? 7 : 5}
                fill={isHover ? "var(--accent)" : "var(--dot)"}
                style={{ transition: "r 0.18s ease, fill 0.18s ease" }}
              />
              <text
                x={labelRight ? (compact ? 10 : 14) : compact ? -10 : -14}
                y={compact ? 4 : 5}
                textAnchor={labelRight ? "start" : "end"}
                fontSize={compact ? 11 : 14}
                fontWeight={compact ? 700 : 500}
                fill={compact ? "var(--text-muted)" : "var(--text)"}
                opacity={isHover ? 1 : compact ? 0.85 : 0.9}
                letterSpacing={compact ? 0.5 : 0}
                style={{ pointerEvents: "none" }}
              >
                {compact ? (
                  p.code
                ) : (
                  <>
                    <tspan fontSize={10} fontWeight={700} fill="var(--text-muted)" letterSpacing={0.5}>
                      {p.code}{" "}
                    </tspan>
                    {p.name}
                  </>
                )}
              </text>
            </g>
          );
        })}
      </svg>

      {/* x axis label */}
      <div className="pointer-events-none absolute bottom-[-6px] left-0 right-0 text-center text-xs font-medium tracking-[0.18em] text-text-muted">
        {metric.axisLabel}
      </div>

      {/* tooltip */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute z-10 w-44 rounded-xl border border-border bg-surface-2/95 p-3 shadow-xl shadow-black/50 backdrop-blur"
            style={{
              left: Math.min(Math.max(x(hovered.x) - 88, 4), Math.max(4, w - 180)),
              top: Math.max(y(hovered.salary) - 96, 4),
            }}
          >
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold tracking-wider text-text-muted">{hovered.code}</span>
              <span className="text-sm font-semibold text-text">{hovered.name}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-text-muted">Salary</span>
              <span className="tabular font-semibold text-accent">${hovered.salary.toLocaleString()}</span>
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
