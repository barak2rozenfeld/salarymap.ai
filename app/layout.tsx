import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LocaleProvider } from "@/components/LocaleProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://salarymap.ai";
const TITLE = "SalaryMap.ai: Visualizing the World's Salaries";
const DESCRIPTION =
  "Explore salaries by profession across 107 countries through interactive charts. See where a software engineer earns the most, and where it's actually worth living, built from World Bank, UNDP and US BLS data.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s · SalaryMap.ai",
  },
  description: DESCRIPTION,
  applicationName: "SalaryMap.ai",
  keywords: [
    "salary comparison",
    "salary by country",
    "software engineer salary",
    "cost of living",
    "quality of life",
    "global salaries",
    "salary map",
  ],
  authors: [{ name: "SalaryMap.ai" }],
  alternates: { canonical: "/" },
  openGraph: {
    title: TITLE,
    description:
      "Salary vs. quality of life, visualized across 107 countries. Explore salaries by profession and country.",
    url: "/",
    siteName: "SalaryMap.ai",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description:
      "Salary vs. quality of life, visualized across 107 countries.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  icons: { icon: "/favicon.svg", apple: "/favicon.svg" },
  category: "finance",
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
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
