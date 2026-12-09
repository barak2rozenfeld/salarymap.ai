import CURRENCIES from "@/data/currencies.json";

/** Pay interval the user can switch between. */
export type Period = "year" | "month" | "week";
export const PERIODS: Period[] = ["year", "month", "week"];
const DIVISOR: Record<Period, number> = { year: 1, month: 12, week: 52 };

const RATES = CURRENCIES.rates as Record<string, number>;
const BY_COUNTRY = CURRENCIES.byCountry as Record<string, string>;

export const DEFAULT_CURRENCY = "USD";

/** Currency codes offered in the selector: majors first, then the rest A→Z. */
const PINNED = ["USD", "EUR", "GBP"];
export const CURRENCY_CODES: string[] = [
  ...PINNED.filter((c) => c in RATES),
  ...Object.keys(RATES).filter((c) => !PINNED.includes(c)).sort(),
];

export function isCurrency(code: string): boolean {
  return code in RATES;
}

/** The display currency for a country (ISO alpha-2), falling back to USD. */
export function currencyForCountry(code: string | null | undefined): string {
  if (!code) return DEFAULT_CURRENCY;
  return BY_COUNTRY[code.toUpperCase()] ?? DEFAULT_CURRENCY;
}

/** Convert a USD annual figure to the target currency + period (number only). */
export function convert(usdAnnual: number, code: string, period: Period = "year"): number {
  const rate = RATES[code] ?? 1;
  return (usdAnnual * rate) / DIVISOR[period];
}

const nfCache: Record<string, Intl.NumberFormat> = {};
function formatter(locale: string, code: string): Intl.NumberFormat {
  const key = `${locale}:${code}`;
  if (!nfCache[key]) {
    try {
      nfCache[key] = new Intl.NumberFormat(locale, {
        style: "currency",
        currency: code,
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
      });
    } catch {
      nfCache[key] = new Intl.NumberFormat(locale, {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
      });
    }
  }
  return nfCache[key];
}

/** Year of the exchange rates (e.g. "2024"), for the disclosure note. */
export const RATE_YEARS: string = (CURRENCIES._meta as { rateYears?: string }).rateYears ?? "";

/** 3 significant digits: converted estimates must not imply more precision than USD ones. */
function roundSig(n: number): number {
  if (n === 0) return 0;
  const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.abs(n))) - 2));
  return Math.round(n / p) * p;
}

/** Localised currency string for a USD annual figure at the chosen currency/period. */
export function formatMoney(
  usdAnnual: number,
  code: string = DEFAULT_CURRENCY,
  period: Period = "year",
  locale: string = "en",
): string {
  const c = isCurrency(code) ? code : DEFAULT_CURRENCY;
  const raw = convert(usdAnnual, c, period);
  const value = c === DEFAULT_CURRENCY && period === "year" ? raw : roundSig(raw);
  return formatter(locale, c).format(value);
}

/** Short axis label, e.g. "₪350K" / "$12K". */
export function formatMoneyCompact(
  usdAnnual: number,
  code: string = DEFAULT_CURRENCY,
  period: Period = "year",
  locale: string = "en",
): string {
  const c = isCurrency(code) ? code : DEFAULT_CURRENCY;
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: c,
      notation: "compact",
      maximumSignificantDigits: 3,
    }).format(convert(usdAnnual, c, period));
  } catch {
    return formatMoney(usdAnnual, c, period, locale);
  }
}

/** Localised display name of a currency (e.g. "US Dollar"), for the selector. */
export function currencyName(code: string, locale: string = "en"): string {
  try {
    return new Intl.DisplayNames([locale], { type: "currency" }).of(code) ?? code;
  } catch {
    return code;
  }
}
