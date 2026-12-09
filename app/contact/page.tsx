import type { Metadata } from "next";
import ContentShell from "@/components/ContentShell";
import { abs, breadcrumbLd } from "@/lib/seo";

const EMAIL = "hello@salarycompare.ai";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with SalaryCompare.ai — questions, data corrections, partnership and advertising enquiries.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/contact", label: "Contact" },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbLd(crumbs),
      {
        "@type": "ContactPage",
        url: abs("/contact"),
        name: "Contact SalaryCompare.ai",
        email: EMAIL,
      },
    ],
  };

  return (
    <ContentShell crumbs={crumbs} jsonLd={jsonLd}>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Contact us</h1>

      <div className="mt-4 space-y-4 text-sm leading-relaxed text-text-muted">
        <p>
          We&apos;d love to hear from you — whether it&apos;s a question, a data
          correction, a partnership idea or an advertising enquiry.
        </p>

        <div className="rounded-2xl border border-border bg-surface/50 p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">
            Email
          </div>
          <a
            href={`mailto:${EMAIL}`}
            className="mt-1 inline-block text-lg font-bold text-accent hover:underline"
          >
            {EMAIL}
          </a>
          <p className="mt-2 text-xs text-text-muted/80">
            We typically reply within a few business days.
          </p>
        </div>

        <h2 className="pt-2 text-lg font-bold text-text">Reporting a data issue</h2>
        <p>
          Spotted a figure that looks off? Email us the profession, country and
          what you expected to see. Remember that our numbers are modelled
          estimates built from public data — see{" "}
          <a href="/about" className="text-accent hover:underline">
            About
          </a>{" "}
          for the methodology.
        </p>
      </div>
    </ContentShell>
  );
}
