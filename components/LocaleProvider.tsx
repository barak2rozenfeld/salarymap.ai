"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { MESSAGES } from "@/lib/i18n/messages";
import { defaultLocale, dirFor, type Locale } from "@/lib/i18n/config";

type Ctx = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  /** Translate a dotted key path, with optional {var} interpolation. */
  t: (key: string, vars?: Record<string, string | number>) => string;
};

const LocaleContext = createContext<Ctx | null>(null);
const STORAGE_KEY = "salarymap.locale";

function lookup(obj: unknown, path: string): string | undefined {
  const val = path.split(".").reduce<unknown>((acc, k) => {
    if (acc && typeof acc === "object") return (acc as Record<string, unknown>)[k];
    return undefined;
  }, obj);
  return typeof val === "string" ? val : undefined;
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);

  // Restore saved choice on mount (client-only; avoids hydration mismatch).
  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY) as Locale | null;
    if (saved && saved in MESSAGES) setLocaleState(saved);
  }, []);

  // Reflect locale on <html> for a11y + RTL/LTR.
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dirFor(locale);
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    window.localStorage.setItem(STORAGE_KEY, l);
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      const raw =
        lookup(MESSAGES[locale], key) ?? lookup(MESSAGES[defaultLocale], key) ?? key;
      if (!vars) return raw;
      return raw.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
    },
    [locale],
  );

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useI18n(): Ctx {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useI18n must be used within LocaleProvider");
  return ctx;
}
