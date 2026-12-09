import { COUNTRIES } from "./data";

// Best-effort, privacy-friendly country guess — no network, no paid API.
// Strategy: IANA timezone → country, then browser locale region subtag.
// Returns an ISO-3166 alpha-2 code only if we actually have data for it.

const TZ_TO_CC: Record<string, string> = {
  // Europe
  "Europe/Zurich": "CH", "Europe/Berlin": "DE", "Europe/Busingen": "DE",
  "Europe/Copenhagen": "DK", "Europe/Amsterdam": "NL", "Europe/London": "GB",
  "Europe/Stockholm": "SE", "Europe/Helsinki": "FI", "Europe/Dublin": "IE",
  "Europe/Madrid": "ES", "Europe/Lisbon": "PT", "Atlantic/Madeira": "PT",
  "Europe/Paris": "FR", "Europe/Rome": "IT", "Europe/Oslo": "NO",
  "Europe/Vienna": "AT", "Europe/Brussels": "BE", "Europe/Luxembourg": "LU",
  "Europe/Warsaw": "PL", "Europe/Prague": "CZ", "Europe/Athens": "GR",
  "Atlantic/Reykjavik": "IS", "Europe/Tallinn": "EE", "Europe/Vilnius": "LT",
  "Europe/Riga": "LV", "Europe/Ljubljana": "SI", "Europe/Bratislava": "SK",
  "Europe/Budapest": "HU", "Europe/Bucharest": "RO", "Europe/Sofia": "BG",
  "Europe/Zagreb": "HR", "Asia/Nicosia": "CY", "Europe/Nicosia": "CY",
  "Europe/Malta": "MT", "Europe/Belgrade": "RS", "Europe/Kyiv": "UA",
  "Europe/Kiev": "UA", "Europe/Tirane": "AL", "Europe/Skopje": "MK",
  "Europe/Sarajevo": "BA", "Europe/Podgorica": "ME", "Asia/Tbilisi": "GE",
  "Asia/Yerevan": "AM", "Asia/Baku": "AZ", "Europe/Chisinau": "MD",
  // Americas
  "America/New_York": "US", "America/Detroit": "US", "America/Chicago": "US",
  "America/Denver": "US", "America/Phoenix": "US", "America/Los_Angeles": "US",
  "America/Anchorage": "US", "Pacific/Honolulu": "US", "America/Toronto": "CA",
  "America/Vancouver": "CA", "America/Edmonton": "CA", "America/Winnipeg": "CA",
  "America/Halifax": "CA", "America/Sao_Paulo": "BR", "America/Bahia": "BR",
  "America/Fortaleza": "BR", "America/Manaus": "BR", "America/Mexico_City": "MX",
  "America/Monterrey": "MX", "America/Tijuana": "MX", "America/Santiago": "CL",
  "America/Bogota": "CO", "America/Lima": "PE", "America/Costa_Rica": "CR",
  "America/Montevideo": "UY", "America/Panama": "PA", "America/Santo_Domingo": "DO",
  "America/Guayaquil": "EC", "America/Guatemala": "GT", "America/Asuncion": "PY",
  "America/La_Paz": "BO", "America/Jamaica": "JM", "America/Port_of_Spain": "TT",
  // Asia
  "Asia/Singapore": "SG", "Asia/Tokyo": "JP", "Asia/Seoul": "KR",
  "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Asia/Shanghai": "CN",
  "Asia/Jakarta": "ID", "Asia/Bangkok": "TH", "Asia/Ho_Chi_Minh": "VN",
  "Asia/Saigon": "VN", "Asia/Manila": "PH", "Asia/Hong_Kong": "HK",
  "Asia/Kuala_Lumpur": "MY", "Asia/Almaty": "KZ", "Asia/Colombo": "LK",
  "Asia/Dhaka": "BD", "Asia/Karachi": "PK", "Asia/Ulaanbaatar": "MN",
  "Asia/Kathmandu": "NP", "Asia/Phnom_Penh": "KH", "Asia/Tashkent": "UZ",
  "Asia/Brunei": "BN",
  // Middle East
  "Asia/Jerusalem": "IL", "Asia/Tel_Aviv": "IL", "Asia/Dubai": "AE",
  "Asia/Riyadh": "SA", "Asia/Qatar": "QA", "Asia/Kuwait": "KW",
  "Asia/Bahrain": "BH", "Asia/Muscat": "OM", "Asia/Amman": "JO",
  "Europe/Istanbul": "TR", "Asia/Istanbul": "TR", "Asia/Baghdad": "IQ",
  // Africa
  "Africa/Johannesburg": "ZA", "Africa/Cairo": "EG", "Africa/Casablanca": "MA",
  "Africa/Nairobi": "KE", "Africa/Lagos": "NG", "Africa/Accra": "GH",
  "Africa/Tunis": "TN", "Africa/Addis_Ababa": "ET", "Africa/Dar_es_Salaam": "TZ",
  "Africa/Dakar": "SN", "Africa/Kampala": "UG", "Africa/Lusaka": "ZM",
  "Africa/Algiers": "DZ", "Africa/Gaborone": "BW", "Africa/Windhoek": "NA",
  // Oceania
  "Pacific/Auckland": "NZ", "Pacific/Fiji": "FJ",
};

function hasData(cc: string): boolean {
  return COUNTRIES.some((c) => c.code === cc);
}

export function guessCountryCode(): string | null {
  if (typeof window === "undefined") return null;

  // 1) Timezone is the most location-accurate client-side signal.
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz) {
      if (TZ_TO_CC[tz] && hasData(TZ_TO_CC[tz])) return TZ_TO_CC[tz];
      if (tz.startsWith("Australia/") && hasData("AU")) return "AU";
      if (tz.startsWith("America/Argentina/") && hasData("AR")) return "AR";
    }
  } catch {
    // ignore — fall through to locale
  }

  // 2) Fall back to the region subtag of the browser language (e.g. en-US → US).
  const langs = [
    typeof navigator !== "undefined" ? navigator.language : "",
    ...(typeof navigator !== "undefined" ? navigator.languages || [] : []),
  ];
  for (const l of langs) {
    const m = /[-_]([A-Za-z]{2})$/.exec(l || "");
    if (m) {
      const cc = m[1].toUpperCase();
      if (hasData(cc)) return cc;
    }
  }

  return null;
}
