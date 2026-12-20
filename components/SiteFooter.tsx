"use client";

import Link from "next/link";
import { DATASET_META } from "@/lib/data";
import { OPERATOR } from "@/lib/seo";
import { APP_VERSION, APP_RELEASE_DATE } from "@/lib/version";
import { useI18n } from "./LocaleProvider";
import CookieSettingsButton from "./CookieSettingsButton";

const LINKS = [
  { href: "/guides", label: "Guides" },
  { href: "/methodology", label: "Methodology" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/cookies", label: "Cookies" },
  { href: "/terms", label: "Terms" },
];

export default function SiteFooter() {
  const { t, locale } = useI18n();
  // Real dataset build date (from scripts/build_data.py → dataset.json).
  const updated = new Date(DATASET_META.generatedAt).toLocaleDateString(
    locale === "he" ? "he-IL" : "en-US",
    { year: "numeric", month: "long", timeZone: "UTC" },
  );
  return (
    <footer className="mt-8 px-1 text-center text-xs text-text-muted">
      <nav className="mb-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="transition-colors hover:text-text">
            {l.label}
          </Link>
        ))}
        <CookieSettingsButton />
      </nav>
      {t("footer.note")} ·{" "}
      <span className="text-text-muted/70">{t("footer.updated", { date: updated })}</span>
      <p className="mt-2 text-text-muted/60">© {new Date().getFullYear()} {OPERATOR.name} · SalaryCompare.ai</p>
      <p className="mt-1 text-text-muted/50">Version {APP_VERSION} · Released {APP_RELEASE_DATE}</p>
    </footer>
  );
}
