"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useI18n } from "./LocaleProvider";
import { guessCountryCode } from "@/lib/geo";
import {
  DEFAULT_CURRENCY,
  PERIODS,
  convert,
  currencyForCountry,
  formatMoney,
  formatMoneyCompact,
  isCurrency,
  type Period,
} from "@/lib/currency";

type Ctx = {
  code: string;
  period: Period;
  /** true after mount: SSR + first client render use USD/year (hydration-safe). */
  ready: boolean;
  setCurrency: (c: string) => void;
  setPeriod: (p: Period) => void;
  /** Format a USD ANNUAL figure at the active currency + period. */
  fmt: (usdAnnual: number, periodOverride?: Period) => string;
  /** PPP-adjusted figures: follow the period but always stay in US$ (FX would be meaningless). */
  fmtReal: (usdAnnual: number) => string;
  /** Compact axis label at the active currency + period. */
  fmtCompact: (usdAnnual: number) => string;
  /** Display units per USD-per-year at the active currency + period (1 for USD/year). */
  factor: number;
};

const CurrencyContext = createContext<Ctx | null>(null);
const CUR_KEY = "salarymap.currency";
const PER_KEY = "salarymap.period";

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const { locale } = useI18n();
  const [code, setCode] = useState(DEFAULT_CURRENCY);
  const [period, setPeriodState] = useState<Period>("year");
  const [ready, setReady] = useState(false);

  // Client-only: saved choice wins, else auto-detect from the visitor's country.
  useEffect(() => {
    try {
      const savedCur = window.localStorage.getItem(CUR_KEY);
      const savedPer = window.localStorage.getItem(PER_KEY) as Period | null;
      if (savedCur && isCurrency(savedCur)) setCode(savedCur);
      else setCode(currencyForCountry(guessCountryCode()));
      if (savedPer && PERIODS.includes(savedPer)) setPeriodState(savedPer);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  const setCurrency = useCallback((c: string) => {
    setCode(c);
    try {
      window.localStorage.setItem(CUR_KEY, c);
    } catch {
      /* ignore */
    }
  }, []);

  const setPeriod = useCallback((p: Period) => {
    setPeriodState(p);
    try {
      window.localStorage.setItem(PER_KEY, p);
    } catch {
      /* ignore */
    }
  }, []);

  const fmt = useCallback(
    (usdAnnual: number, periodOverride?: Period) =>
      formatMoney(
        usdAnnual,
        ready ? code : DEFAULT_CURRENCY,
        periodOverride ?? (ready ? period : "year"),
        locale,
      ),
    [code, period, ready, locale],
  );

  const fmtReal = useCallback(
    (usdAnnual: number) =>
      formatMoney(usdAnnual, DEFAULT_CURRENCY, ready ? period : "year", locale),
    [period, ready, locale],
  );

  const fmtCompact = useCallback(
    (usdAnnual: number) =>
      formatMoneyCompact(
        usdAnnual,
        ready ? code : DEFAULT_CURRENCY,
        ready ? period : "year",
        locale,
      ),
    [code, period, ready, locale],
  );

  const factor = ready ? convert(1, code, period) : 1;

  const value = useMemo(
    () => ({ code, period, ready, setCurrency, setPeriod, fmt, fmtReal, fmtCompact, factor }),
    [code, period, ready, setCurrency, setPeriod, fmt, fmtReal, fmtCompact, factor],
  );
  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): Ctx {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used within CurrencyProvider");
  return ctx;
}
