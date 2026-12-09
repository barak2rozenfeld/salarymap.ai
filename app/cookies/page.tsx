import type { Metadata } from "next";
import Link from "next/link";
import ContentShell from "@/components/ContentShell";
import { abs, breadcrumbLd } from "@/lib/seo";

const UPDATED = "December 9, 2026";
const EMAIL = "hello@salarycompare.ai";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "What cookies SalaryCompare.ai uses (essential, analytics, advertising), why, and how to control or withdraw your consent.",
  alternates: { canonical: "/cookies" },
};

const ROWS = [
  {
    type: "Essential",
    purpose: "Remember your language and consent choice. Always on — the Site can't work without them.",
    who: "SalaryCompare.ai (local storage)",
  },
  {
    type: "Analytics",
    purpose: "Measure aggregate, anonymised usage so we can improve content and performance.",
    who: "Google Analytics",
  },
  {
    type: "Advertising",
    purpose: "Show and measure ads that keep the Site free, and limit repetition.",
    who: "Google AdSense & partners",
  },
];

export default function CookiePage() {
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/cookies", label: "Cookie Policy" },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbLd(crumbs),
      { "@type": "WebPage", url: abs("/cookies"), name: "Cookie Policy" },
    ],
  };

  return (
    <ContentShell crumbs={crumbs} jsonLd={jsonLd}>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Cookie Policy</h1>
      <p className="mt-2 text-xs text-text-muted">Last updated: {UPDATED}</p>

      <div className="mt-5 space-y-4 text-sm leading-relaxed text-text-muted">
        <p>
          Cookies are small files (and similar technologies such as local storage)
          stored on your device. We use them to run the Site, understand usage and
          display advertising. This policy explains what we use and how to control
          it.
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Cookies we use</h2>
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[480px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-text-muted">
                <th className="px-3 py-2.5 text-start font-semibold">Category</th>
                <th className="px-3 py-2.5 text-start font-semibold">Purpose</th>
                <th className="px-3 py-2.5 text-start font-semibold">Set by</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.type} className="border-b border-border/50 last:border-0">
                  <td className="px-3 py-2.5 font-semibold text-text">{r.type}</td>
                  <td className="px-3 py-2.5 text-text-muted">{r.purpose}</td>
                  <td className="px-3 py-2.5 text-text-muted">{r.who}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="pt-2 text-lg font-bold text-text">Managing your consent</h2>
        <p>
          When required (e.g. in the EEA and UK), analytics and advertising cookies
          load <strong className="text-text">only after you accept</strong> them via
          our consent banner. You can change your mind at any time by clearing this
          site&apos;s data in your browser, which will make the banner reappear.
        </p>
        <p>
          You can also control cookies in your browser settings and opt out of
          personalised ads via{" "}
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            Google Ads Settings
          </a>
          .
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">More information</h2>
        <p>
          See our{" "}
          <Link href="/privacy" className="text-accent hover:underline">
            Privacy Policy
          </Link>{" "}
          for the full picture, or email{" "}
          <a href={`mailto:${EMAIL}`} className="text-accent hover:underline">
            {EMAIL}
          </a>{" "}
          with any questions.
        </p>
      </div>
    </ContentShell>
  );
}
