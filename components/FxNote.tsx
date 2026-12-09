"use client";

import { useCurrency } from "./CurrencyProvider";
import { useI18n } from "./LocaleProvider";
import { RATE_YEARS } from "@/lib/currency";

/** Exchange-rate disclosure, shown only while figures are converted from US$. */
export default function FxNote({ className = "" }: { className?: string }) {
  const { code, ready } = useCurrency();
  const { t } = useI18n();
  if (!ready || code === "USD") return null;
  return (
    <p className={`px-1 text-xs text-text-muted ${className}`}>
      {t("money.fxNote", { years: RATE_YEARS })}
    </p>
  );
}
