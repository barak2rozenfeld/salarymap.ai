// Static message catalogs for the interim client-side language switcher.
// Missing keys in any locale fall back to English (see LocaleProvider).
// The SEO-grade next-intl routing (/en/, /he/ URLs) remains the planned
// i18n milestone.
import en from "@/messages/en.json";
import he from "@/messages/he.json";
import ar from "@/messages/ar.json";
import de from "@/messages/de.json";
import es from "@/messages/es.json";
import fr from "@/messages/fr.json";
import pt from "@/messages/pt.json";
import it from "@/messages/it.json";
import ru from "@/messages/ru.json";
import zh from "@/messages/zh.json";
import ja from "@/messages/ja.json";
import nl from "@/messages/nl.json";
import type { Locale } from "./config";

type Messages = typeof en;

// Partial catalogs are allowed; LocaleProvider falls back to English per key.
export const MESSAGES: Record<Locale, Messages> = {
  en: en as Messages,
  he: he as Messages,
  ar: ar as Messages,
  de: de as Messages,
  es: es as Messages,
  fr: fr as Messages,
  pt: pt as Messages,
  it: it as Messages,
  ru: ru as Messages,
  zh: zh as Messages,
  ja: ja as Messages,
  nl: nl as Messages,
};
