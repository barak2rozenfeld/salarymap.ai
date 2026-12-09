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
    purpose: "Remember your language, consent choice, display currency and pay period, and comparison selections (countries, your country). Always on — the Site can't work without them.",
    who: "SalaryCompare.ai (local storage)",
  },
  {
    type: "Analytics (planned — not active)",
    purpose: "Would measure aggregate, anonymised usage to improve content. Not currently used; if enabled, loads only after you accept.",
    who: "Not currently set",
  },
  {
    type: "Advertising (planned — not active)",
    purpose: "Would show and measure ads that keep the Site free. Not currently used; if enabled, loads only after you accept.",
    who: "Not currently set",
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
          stored on your device. Today we use only essential local storage to run the
          Site; we do <strong className="text-text">not</strong> currently use analytics
          or advertising cookies. This policy explains what we use and how to control
          it if that changes.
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
          When required (e.g. in the EEA, UK and Switzerland), any analytics and
          advertising cookies would load{" "}
          <strong className="text-text">only after you accept</strong> them via our
          consent banner. You can change or withdraw your choice at any time using the{" "}
          <strong className="text-text">Cookie settings</strong> link in the footer —
          no need to clear your browser data.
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
