// Static message catalogs for the interim client-side language switcher.
// en/he are fully translated; de/es/fr fall back to English until their
// messages/<locale>.json files are added. The SEO-grade next-intl routing
// (/en/, /he/ URLs) remains the planned i18n milestone.
import en from "@/messages/en.json";
import he from "@/messages/he.json";
import type { Locale } from "./config";

type Messages = typeof en;

export const MESSAGES: Record<Locale, Messages> = {
  en: en as Messages,
  he: he as Messages,
  de: en as Messages,
  es: en as Messages,
  fr: en as Messages,
};
