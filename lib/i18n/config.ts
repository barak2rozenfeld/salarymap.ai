// Single place to manage languages. Add a locale here + a messages/<locale>.json
// file — no other code, DNS, infra, or deployment change required.
// Kept framework-agnostic (no next-intl import yet) so it is safe to consume
// anywhere. The next-intl wiring (routing.ts / request.ts / middleware) will
// import these constants during the i18n implementation task.

export const locales = ["en", "he", "ar", "de", "es", "fr", "pt", "it", "ru", "zh", "ja", "nl"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

// Right-to-left languages. Extend as RTL languages are added (e.g. "ar").
export const rtlLocales: readonly string[] = ["he", "ar", "fa", "ur"];

// Native names shown in the language picker.
export const localeLabels: Record<Locale, string> = {
  en: "English",
  he: "עברית",
  ar: "العربية",
  de: "Deutsch",
  es: "Español",
  fr: "Français",
  pt: "Português",
  it: "Italiano",
  ru: "Русский",
  zh: "中文",
  ja: "日本語",
  nl: "Nederlands",
};

// Locale prefixing strategy — "always" means even the default locale is prefixed
// (/en/...), giving every page a single canonical, self-referencing URL.
export const localePrefix = "always" as const;

// Crawl-safe: do NOT auto-redirect based on Accept-Language.
export const localeDetection = false;

export function isRtl(locale: string): boolean {
  return rtlLocales.includes(locale);
}

export function dirFor(locale: string): "rtl" | "ltr" {
  return isRtl(locale) ? "rtl" : "ltr";
}
