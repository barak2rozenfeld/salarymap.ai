"use client";

import { useCurrency } from "./CurrencyProvider";
import type { Period } from "@/lib/currency";

/**
 * Renders a USD ANNUAL figure in the visitor's selected currency + period.
 * Server/first render emits USD/year (keeps the indexed HTML stable for SEO and
 * avoids hydration mismatch); it converts for the viewer after mount.
 */
export default function Money({ usd, period }: { usd: number; period?: Period }) {
  const { fmt } = useCurrency();
  return <>{fmt(usd, period)}</>;
}
