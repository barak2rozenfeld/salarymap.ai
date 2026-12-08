"use client";

import { useI18n } from "./LocaleProvider";

// Static content revision date (not runtime `now`, to avoid hydration drift and
// to honestly reflect when the illustrative dataset was last touched).
const LAST_UPDATED = "December 2026";

export default function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="mt-8 px-1 text-center text-xs text-text-muted">
      {t("footer.note")} ·{" "}
      <span className="text-text-muted/70">
        {t("footer.updated", { date: LAST_UPDATED })}
      </span>
    </footer>
  );
}
