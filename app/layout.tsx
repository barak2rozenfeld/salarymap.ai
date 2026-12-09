import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LocaleProvider } from "@/components/LocaleProvider";
import { CurrencyProvider } from "@/components/CurrencyProvider";
import ConsentBanner from "@/components/ConsentBanner";
import AdSense from "@/components/AdSense";
import { COUNTRIES, OCCUPATIONS } from "@/lib/data";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// Counts come from the dataset so SEO copy never goes stale when data grows.
const N_COUNTRIES = COUNTRIES.length;
const N_JOBS = OCCUPATIONS.length;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://salarycompare.ai";
const TITLE = "SalaryCompare.ai: Visualizing the World's Salaries";
const DESCRIPTION =
  `Compare salaries for ${N_JOBS}+ professions across ${N_COUNTRIES} countries through interactive charts. See where a software engineer, AI engineer or nurse earns the most, and where it's actually worth living, built from World Bank, UNDP and US BLS data.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s · SalaryCompare.ai",
  },
  description: DESCRIPTION,
  applicationName: "SalaryCompare.ai",
  keywords: [
    "salary comparison",
    "salary by country",
    "software engineer salary",
    "AI engineer salary",
    "machine learning engineer salary",
    "data scientist salary",
    "cost of living",
    "quality of life",
    "global salaries",
    "salary map",
  ],
  authors: [{ name: "SalaryCompare.ai" }],
  alternates: { canonical: "/" },
  openGraph: {
    title: TITLE,
    description: `Salary vs. quality of life, visualized across ${N_COUNTRIES} countries and ${N_JOBS}+ professions. Explore where each job is worth the most.`,
    url: "/",
    siteName: "SalaryCompare.ai",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: `Salary vs. quality of life, visualized across ${N_COUNTRIES} countries and ${N_JOBS}+ professions.`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  icons: { icon: "/favicon.svg", apple: "/favicon.svg" },
  category: "finance",
  // Google Search Console site-ownership verification (public token, not a secret).
  verification: { google: "nXlEg4dWHeBubxBk3Vpc3jBZINiGaC9hROY4B6-Vaec" },
};

export const viewport: Viewport = {
  themeColor: "#070b10",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body>
        <div className="aurora" aria-hidden>
          <span className="a1" />
          <span className="a2" />
          <span className="a3" />
        </div>
        <div className="grid-overlay" aria-hidden />
        <LocaleProvider>
          <CurrencyProvider>{children}</CurrencyProvider>
        </LocaleProvider>
        <ConsentBanner />
        <AdSense />
      </body>
    </html>
  );
}
