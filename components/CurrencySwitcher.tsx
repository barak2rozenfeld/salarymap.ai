"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCurrency } from "./CurrencyProvider";
import { useI18n } from "./LocaleProvider";
import { CURRENCY_CODES, PERIODS, RATE_YEARS, currencyName } from "@/lib/currency";

export default function CurrencySwitcher() {
  const { code, period, setCurrency, setPeriod } = useCurrency();
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const s = q.trim().toLowerCase();
  const filtered = CURRENCY_CODES.filter(
    (c) => !s || c.toLowerCase().includes(s) || currencyName(c, locale).toLowerCase().includes(s),
  );

  return (
    <div className="flex items-center gap-1.5">
      {/* period: annual / monthly / weekly */}
      <div className="flex rounded-full border border-border bg-surface p-0.5 text-xs">
        {PERIODS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            aria-pressed={period === p}
            className={`rounded-full px-2 py-1 font-medium transition-colors ${
              period === p ? "bg-accent text-bg" : "text-text-muted hover:text-text"
            }`}
          >
            {t(`period.${p}`)}
          </button>
        ))}
      </div>

      {/* currency picker */}
      <div ref={ref} className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={t("controls.currency")}
          className="flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1.5 text-sm font-medium text-text-muted transition-colors hover:border-accent/50 hover:text-text"
        >
          <span>{code}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="absolute end-0 z-30 mt-2 w-64 rounded-2xl border border-border bg-surface-2 p-2 shadow-2xl shadow-black/50"
            >
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("controls.search")}
                // eslint-disable-next-line jsx-a11y/no-autofocus
                autoFocus
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text outline-none placeholder:text-text-muted/60 focus:border-accent/60"
              />
              <ul role="listbox" className="mt-2 max-h-64 overflow-auto">
                {filtered.map((c) => {
                  const active = c === code;
                  return (
                    <li key={c} role="option" aria-selected={active}>
                      <button
                        type="button"
                        onClick={() => {
                          setCurrency(c);
                          setOpen(false);
                          setQ("");
                        }}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                          active ? "bg-accent/15 text-accent" : "text-text hover:bg-white/5"
                        }`}
                      >
                        <span className="min-w-0 truncate">{currencyName(c, locale)}</span>
                        <span className="shrink-0 text-xs text-text-muted">{c}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 border-t border-border px-2 pt-2 text-[11px] leading-snug text-text-muted">
                {t("money.fxNote", { years: RATE_YEARS })}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
