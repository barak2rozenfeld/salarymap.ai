import type { Metadata } from "next";
import Link from "next/link";
import ContentShell from "@/components/ContentShell";
import { abs, breadcrumbLd, OPERATOR } from "@/lib/seo";

const UPDATED = "December 12, 2026";
const EMAIL = OPERATOR.email;

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "The terms governing your use of SalaryCompare.ai, including the important disclaimer that all salary figures are modelled estimates.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/terms", label: "Terms of Use" },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbLd(crumbs),
      { "@type": "WebPage", url: abs("/terms"), name: "Terms of Use" },
    ],
  };

  return (
    <ContentShell crumbs={crumbs} jsonLd={jsonLd}>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Terms of Use</h1>
      <p className="mt-2 text-xs text-text-muted">Last updated: {UPDATED}</p>

      <div className="mt-5 space-y-4 text-sm leading-relaxed text-text-muted">
        <p>
          By accessing <strong className="text-text">salarycompare.ai</strong> (the
          &quot;Site&quot;), operated by{" "}
          <strong className="text-text">{OPERATOR.name}</strong> ({OPERATOR.country}),
          you agree to these Terms of Use. If you do not agree, please do not use the
          Site.
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Estimates, not advice</h2>
        <p>
          All salary figures on the Site are{" "}
          <strong className="text-text">modelled estimates</strong> derived from
          public data, provided for general informational purposes only. They are
          not job offers, financial, legal, tax or career advice, and they do not
          guarantee any particular salary. Always verify important decisions with
          qualified professionals and primary sources.
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">No warranty</h2>
        <p>
          The Site and its content are provided &quot;as is&quot; and &quot;as
          available&quot; without warranties of any kind, express or implied,
          including accuracy, completeness or fitness for a particular purpose. Data
          may contain errors or be out of date.
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Limitation of liability</h2>
        <p>
          To the fullest extent permitted by law, {OPERATOR.name} and SalaryCompare.ai
          are not liable for any damages arising from your use of, or reliance on, the
          Site or its content.
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Intellectual property</h2>
        <p>
          The Site&apos;s design, text and original compilations are owned by
          {" "}{OPERATOR.name} (operating SalaryCompare.ai). Underlying public data
          remains subject to the licenses of its
          respective sources (see{" "}
          <Link href="/about" className="text-accent hover:underline">
            About
          </Link>
          ). You may share links to the Site and cite it with attribution.
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Third-party links &amp; ads</h2>
        <p>
          The Site may contain advertising (not currently active) and links to
          third-party websites. We are not responsible for the content, policies or
          practices of third parties.
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Changes</h2>
        <p>
          We may update these Terms at any time; the &quot;Last updated&quot; date
          will change accordingly. Continued use of the Site means you accept the
          revised Terms.
        </p>

        <h2 className="pt-2 text-lg font-bold text-text">Contact</h2>
        <p>
          Questions about these Terms? Email{" "}
          <a href={`mailto:${EMAIL}`} className="text-accent hover:underline">
            {EMAIL}
          </a>
          .
        </p>
      </div>
    </ContentShell>
  );
}
