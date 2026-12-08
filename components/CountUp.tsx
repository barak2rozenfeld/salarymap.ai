"use client";

import { animate } from "framer-motion";
import { useEffect, useRef } from "react";
import { formatUsd } from "@/lib/data";

/**
 * Animated number that counts from its previous value to the new one whenever
 * `value` changes. Ref-based (writes textContent directly) so there is no
 * hydration mismatch: the first render prints the real value, and animation
 * only kicks in on later changes (e.g. switching profession).
 */
export default function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const from = prev.current;
    const to = value;
    prev.current = value;
    if (from === to) {
      node.textContent = formatUsd(to);
      return;
    }
    const controls = animate(from, to, {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        node.textContent = formatUsd(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [value]);

  return <span ref={ref}>{formatUsd(value)}</span>;
}
