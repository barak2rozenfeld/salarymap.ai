import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LocaleProvider } from "@/components/LocaleProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SalaryMap.ai — Visualizing the World's Salaries",
  description:
    "Explore salaries by profession and country through interactive charts. See where a software engineer earns the most — and where it's actually worth living.",
  openGraph: {
    title: "SalaryMap.ai — Visualizing the World's Salaries",
    description:
      "Salary vs. quality of life, visualized. Explore salaries by profession and country.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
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
