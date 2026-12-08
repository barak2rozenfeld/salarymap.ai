"use client";

import { DATASET_META } from "@/lib/data";
import { useI18n } from "./LocaleProvider";

export default function SiteFooter() {
  const { t, locale } = useI18n();
  // Real dataset build date (from scripts/build_data.py → dataset.json).
  const updated = new Date(DATASET_META.generatedAt).toLocaleDateString(
    locale === "he" ? "he-IL" : "en-US",
    { year: "numeric", month: "long", timeZone: "UTC" },
  );
  return (
    <footer className="mt-8 px-1 text-center text-xs text-text-muted">
      {t("footer.note")} ·{" "}
      <span className="text-text-muted/70">{t("footer.updated", { date: updated })}</span>
    </footer>
  );
}
