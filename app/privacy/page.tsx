import type { Metadata } from "next";
import Link from "next/link";
import ContentShell from "@/components/ContentShell";
import { abs, breadcrumbLd, OPERATOR } from "@/lib/seo";

const UPDATED = "December 12, 2026";
const EMAIL = OPERATOR.email;

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How SalaryCompare.ai handles data: cookies, analytics, advertising (Google AdSense), your choices and your rights under GDPR/CCPA.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/privacy", label: "Privacy Policy" },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbLd(crumbs),
      { "@type": "WebPage", url: abs("/privacy"), name: "Privacy Policy" },
    ],
  };

  return (
    <ContentShell crumbs={crumbs} jsonLd={jsonLd}>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Privacy Policy</h1>
      <p className="mt-2 text-xs text-text-muted">Last updated: {UPDATED}</p>

      <div className="mt-5 space-y-4 text-sm leading-relaxed text-text-muted">
        <p>
          This Privacy Policy explains how <strong className="text-text">SalaryCompare.ai</strong>{" "}
          (&quot;we&quot;, &quot;us&quot;) handles information when you visit{" "}
          <strong className="text-text">salarycompare.ai</strong> (the &quot;Site&quot;). We keep
          things minimal: we do not require an account and we do not sell your
          personal information.
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Who is responsible (data controller)</h2>
        <p>
          The Site is operated by{" "}
          <strong className="text-text">{OPERATOR.name}</strong> ({OPERATOR.country}),
          who is the data controller responsible for personal data processed through
          the Site. You can contact the controller at{" "}
          <a href={`mailto:${EMAIL}`} className="text-accent hover:underline">
            {EMAIL}
          </a>
          .
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Information we collect</h2>
        <p>
          We do not ask you to register or submit personal details to browse the
          Site. We collect limited information automatically through cookies and
          similar technologies:
        </p>
        <ul className="list-disc space-y-1 ps-5">
          <li>
            <strong className="text-text">Local preferences</strong> — settings such
            as language, display currency, pay period and your consent choice, stored
            in your browser&apos;s local storage on your device and not transmitted to
            us. The default currency is inferred on your device from your time zone
            and browser language; nothing is sent to us to do this.
          </li>
          <li>
            <strong className="text-text">Server logs</strong> — our hosting provider
            (Vercel) automatically processes standard request logs, including IP
            address and user-agent, to deliver and secure the Site.
          </li>
        </ul>
        <p>
          We do <strong className="text-text">not</strong> currently use analytics or
          advertising cookies, and we do not serve ads on the Site at this time. The
          sections below describe what would apply <em>if</em> we enable these in
          future — in which case non-essential cookies would load only after you
          consent.
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">How we use information</h2>
        <ul className="list-disc space-y-1 ps-5">
          <li>To operate, maintain and improve the Site;</li>
          <li>To remember your preferences and consent choices;</li>
          <li>If enabled in future (with your consent): to understand aggregate usage, and to display advertising that keeps the Site free.</li>
        </ul>

        <h2 className="pt-2 text-lg font-bold text-text">Advertising &amp; Google AdSense</h2>
        <p>
          <strong className="text-text">We do not currently serve ads.</strong> If we
          introduce advertising in future, we plan to use{" "}
          <strong className="text-text">Google AdSense</strong>, and this section will
          apply. Google and its
          partners may use cookies and device identifiers to serve ads based on your
          visits to this and other sites. Google&apos;s use of advertising cookies
          enables it and its partners to serve ads to you. You can learn more and opt
          out of personalised advertising in{" "}
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            Google Ads Settings
          </a>{" "}
          and at{" "}
          <a
            href="https://www.aboutads.info"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            aboutads.info
          </a>
          . See also{" "}
          <a
            href="https://policies.google.com/technologies/partner-sites"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            how Google uses data from sites that use its services
          </a>
          .
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Analytics</h2>
        <p>
          <strong className="text-text">We do not currently run analytics.</strong> If
          we enable analytics in future to understand aggregate, anonymised usage, it
          would load only after you have accepted analytics cookies.
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Cookies &amp; your choices</h2>
        <p>
          You control cookies via our consent banner — reopen it any time using the{" "}
          <strong className="text-text">Cookie settings</strong> link in the footer to
          change or withdraw consent — and via your browser settings. In
          the EEA, UK and other regions where required, non-essential cookies
          (analytics and advertising) load only after you consent. For details see
          our{" "}
          <Link href="/cookies" className="text-accent hover:underline">
            Cookie Policy
          </Link>
          .
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Your rights</h2>
        <p>
          Depending on where you live, you may have rights under the{" "}
          <strong className="text-text">GDPR</strong> (EEA/UK) or{" "}
          <strong className="text-text">CCPA/CPRA</strong> (California), including to
          access, correct, delete, or restrict the processing of your personal data,
          and to opt out of the &quot;sale&quot; or &quot;sharing&quot; of personal
          information for targeted advertising. To exercise these rights, contact us
          at{" "}
          <a href={`mailto:${EMAIL}`} className="text-accent hover:underline">
            {EMAIL}
          </a>
          .
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Children</h2>
        <p>
          The Site is not directed to children under 16, and we do not knowingly
          collect their personal information.
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Data retention &amp; security</h2>
        <p>
          We retain only what we need, for as long as needed for the purposes above.
          Analytics and advertising data are retained according to our providers&apos;
          policies. No method of transmission or storage is 100% secure, but we take
          reasonable measures to protect information.
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Changes to this policy</h2>
        <p>
          We may update this policy from time to time. We will revise the &quot;Last
          updated&quot; date above when we do.
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Contact</h2>
        <p>
          Questions about this policy? Email{" "}
          <a href={`mailto:${EMAIL}`} className="text-accent hover:underline">
            {EMAIL}
          </a>{" "}
          or visit our{" "}
          <Link href="/contact" className="text-accent hover:underline">
            Contact page
          </Link>
          .
        </p>
      </div>
    </ContentShell>
  );
}
