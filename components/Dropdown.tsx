"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export type Option = { id: string; label: string; group?: string };

export default function Dropdown({
  caption,
  value,
  options,
  onChange,
  searchable = false,
  placeholder,
  searchPlaceholder = "Search…",
}: {
  caption: string;
  value: string;
  options: Option[];
  onChange: (id: string) => void;
  searchable?: boolean;
  /** Shown when `value` matches no option (e.g. nothing chosen yet). */
  placeholder?: string;
  searchPlaceholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.id === value) ?? (placeholder ? null : options[0]);
  const filtered = query
    ? options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()))
    : options;

  // Preserve insertion order of groups; `null` key = ungrouped.
  const grouped: { group: string | null; items: Option[] }[] = [];
  for (const o of filtered) {
    const key = o.group ?? null;
    let bucket = grouped.find((g) => g.group === key);
    if (!bucket) {
      bucket = { group: key, items: [] };
      grouped.push(bucket);
    }
    bucket.items.push(o);
  }
  const showHeaders = options.some((o) => o.group);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="group flex w-full items-center justify-between rounded-2xl border border-border bg-surface/80 px-5 py-4 text-left transition-colors hover:border-accent/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
      >
        <span className="flex flex-col">
          <span className="text-[11px] uppercase tracking-[0.18em] text-text-muted">
            {caption}
          </span>
          <span className={`mt-0.5 text-base font-semibold ${selected ? "text-text" : "text-text-muted"}`}>
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-text-muted group-hover:text-accent"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M6 9l6 6 6-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute z-20 mt-2 w-full rounded-2xl border border-border bg-surface-2 p-1.5 shadow-2xl shadow-black/50"
          >
            {searchable && (
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="mb-1.5 w-full rounded-xl border border-border bg-bg/60 px-3 py-2 text-sm text-text outline-none placeholder:text-text-muted focus:border-accent/50"
              />
            )}
            <div className="scroll-thin max-h-72 overflow-auto">
            {grouped.map((g) => (
              <div key={g.group ?? "_"}>
                {showHeaders && g.group && (
                  <div className="sticky top-0 z-10 bg-surface-2 px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted/80">
                    {g.group}
                  </div>
                )}
                {g.items.map((o) => {
                  const active = o.id === value;
                  return (
                    <li key={o.id} role="option" aria-selected={active}>
                      <button
                        type="button"
                        onClick={() => {
                          onChange(o.id);
                          setOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-left text-sm transition-colors ${
                          active
                            ? "bg-accent/15 text-accent"
                            : "text-text hover:bg-white/5"
                        }`}
                      >
                        {o.label}
                        {active && (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path
                              d="M5 13l4 4L19 7"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </button>
                    </li>
                  );
                })}
              </div>
            ))}
            {filtered.length === 0 && (
              <li className="px-4 py-3 text-sm text-text-muted">No matches</li>
            )}
            </div>
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
