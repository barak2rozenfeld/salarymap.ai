"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { COUNTRIES, REGIONS, flagUrl, type Region } from "@/lib/data";
import { useI18n } from "./LocaleProvider";

const BY_REGION: { region: Region; codes: string[] }[] = REGIONS.map((region) => ({
  region,
  codes: COUNTRIES.filter((c) => c.region === region).map((c) => c.code),
})).filter((g) => g.codes.length > 0);

export default function CountryPicker({
  open,
  onClose,
  selected,
  onChange,
}: {
  open: boolean;
  onClose: () => void;
  selected: Set<string>;
  onChange: (next: Set<string>) => void;
}) {
  const { t, country } = useI18n();
  const [query, setQuery] = useState("");

  // Close on Escape + lock body scroll while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const q = query.trim().toLowerCase();
  const groups = useMemo(
    () =>
      BY_REGION.map((g) => ({
        ...g,
        items: COUNTRIES.filter((c) => c.region === g.region)
          .map((c) => ({ code: c.code, label: country(c.code, c.name) }))
          .filter((c) => !q || c.label.toLowerCase().includes(q)),
      })).filter((g) => g.items.length > 0),
    [q, country],
  );

  const toggle = (code: string) => {
    const next = new Set(selected);
    next.has(code) ? next.delete(code) : next.add(code);
    onChange(next);
  };
  const setMany = (codes: string[], on: boolean) => {
    const next = new Set(selected);
    codes.forEach((c) => (on ? next.add(c) : next.delete(c)));
    onChange(next);
  };
  const allCodes = COUNTRIES.map((c) => c.code);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* backdrop */}
          <button
            aria-label={t("picker.done")}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ y: 40, scale: 0.98, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 30, scale: 0.98, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="relative flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-border bg-surface-2/95 shadow-2xl shadow-black/60 backdrop-blur-xl sm:rounded-3xl"
          >
            {/* header */}
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight">{t("picker.title")}</h2>
                <p className="text-xs text-text-muted">
                  {t("picker.selectedOf", { n: selected.size, total: allCodes.length })}
                </p>
              </div>
              <button
                onClick={onClose}
                className="rounded-full border border-border bg-surface px-4 py-1.5 text-sm font-semibold text-accent transition-colors hover:border-accent"
              >
                {t("picker.done")}
              </button>
            </div>

            {/* search + global actions */}
            <div className="flex flex-col gap-2 border-b border-border px-5 py-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <svg className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                  <path d="M21 21l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("picker.search")}
                  className="w-full rounded-full border border-border bg-surface py-2 ps-9 pe-3 text-sm text-text outline-none transition-colors focus:border-accent"
                />
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  onClick={() => onChange(new Set(allCodes))}
                  className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:border-accent/60 hover:text-text"
                >
                  {t("picker.selectAll")}
                </button>
                <button
                  onClick={() => onChange(new Set())}
                  className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:border-accent/60 hover:text-text"
                >
                  {t("picker.clear")}
                </button>
              </div>
            </div>

            {/* scrollable country grid grouped by region */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              {groups.map((g) => {
                const codes = g.items.map((c) => c.code);
                const on = codes.filter((c) => selected.has(c)).length;
                return (
                  <div key={g.region} className="mb-5 last:mb-0">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">
                        {t(`regions.${g.region}`)}
                        <span className="ms-1.5 text-text-muted/60">{on}/{codes.length}</span>
                      </span>
                      <div className="flex gap-1.5">
                        <button onClick={() => setMany(codes, true)} className="rounded-full px-2 py-0.5 text-[11px] font-medium text-text-muted transition-colors hover:text-accent">
                          {t("picker.all")}
                        </button>
                        <button onClick={() => setMany(codes, false)} className="rounded-full px-2 py-0.5 text-[11px] font-medium text-text-muted transition-colors hover:text-accent">
                          {t("picker.none")}
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {g.items.map((c) => {
                        const isOn = selected.has(c.code);
                        return (
                          <button
                            key={c.code}
                            onClick={() => toggle(c.code)}
                            aria-pressed={isOn}
                            className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-start text-sm transition-colors ${
                              isOn
                                ? "border-accent/60 bg-accent/12 text-text"
                                : "border-border bg-surface/60 text-text-muted hover:border-accent/35 hover:text-text"
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={flagUrl(c.code)} alt="" width={20} height={14} className="flag-chip h-3.5 w-5 shrink-0" />
                            <span className="min-w-0 flex-1 truncate">{c.label}</span>
                            <span
                              className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                                isOn ? "border-accent bg-accent text-bg" : "border-border"
                              }`}
                            >
                              {isOn && (
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                                  <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              {groups.length === 0 && (
                <p className="py-8 text-center text-sm text-text-muted">—</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
