import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContentShell from "@/components/ContentShell";
import { GUIDES, getGuide } from "@/lib/guides";
import { COUNTRIES, OCCUPATIONS } from "@/lib/data";
import { abs, breadcrumbLd, OPERATOR } from "@/lib/seo";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      title: guide.title,
      description: guide.description,
      url: `/guides/${guide.slug}`,
      type: "article",
    },
  };
}

export default async function GuideArticlePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const relatedOccs = guide.relatedProfessions
    .map((id) => OCCUPATIONS.find((o) => o.id === id))
    .filter((o): o is NonNullable<typeof o> => Boolean(o));

  const relatedCountries = guide.relatedCountries
    .map((code) => COUNTRIES.find((c) => c.code.toLowerCase() === code))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const otherGuides = GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3);

  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/guides", label: "Guides" },
    { href: `/guides/${guide.slug}`, label: guide.title },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbLd(crumbs),
      {
        "@type": "Article",
        headline: guide.title,
        description: guide.description,
        datePublished: guide.publishedAt,
        dateModified: guide.updatedAt,
        author: { "@type": "Person", name: OPERATOR.name },
        publisher: { "@type": "Organization", name: "SalaryCompare.ai" },
        mainEntityOfPage: abs(`/guides/${guide.slug}`),
      },
    ],
  };

  return (
    <ContentShell crumbs={crumbs} jsonLd={jsonLd}>
      <article>
        <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
          <span className="font-semibold uppercase tracking-wide text-accent">
            {guide.category}
          </span>
          <span aria-hidden>·</span>
          <span>{guide.readMinutes} min read</span>
          <span aria-hidden>·</span>
          <span>Updated {guide.updatedAt}</span>
        </div>

        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          {guide.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-text-muted">
          {guide.description}
        </p>

        <div className="mt-6 space-y-6 text-sm leading-relaxed text-text-muted">
          {guide.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-lg font-bold text-text">{section.heading}</h2>
              <div className="mt-2 space-y-3">
                {section.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              {section.bullets && (
                <ul className="mt-3 list-disc space-y-1.5 ps-5">
                  {section.bullets.map((b, idx) => (
                    <li key={idx}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
        <p className="mt-6 rounded-xl border border-border/70 bg-surface/30 px-4 py-3 text-xs leading-relaxed text-text-muted">
          <strong className="text-text">General information only:</strong> This
          guide is for informational purposes and does not constitute financial,
          tax, legal, or immigration advice. Always verify local rules and
          official offers before making career or relocation decisions. See our{" "}
          <Link href="/terms" className="text-accent hover:underline">
            Terms of Use
          </Link>
          .
        </p>
      </article>

      {(relatedOccs.length > 0 || relatedCountries.length > 0) && (
        <section className="mt-8 rounded-xl border border-border bg-surface/40 p-5">
          <h2 className="text-base font-bold text-text">
            Explore the data behind this guide
          </h2>
          {relatedOccs.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium text-text-muted">
                Related professions
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {relatedOccs.map((o) => (
                  <Link
                    key={o.id}
                    href={`/professions/${o.id}`}
                    className="rounded-full border border-border bg-surface/60 px-3 py-1 text-xs text-text transition-colors hover:border-accent/50 hover:text-accent"
                  >
                    {o.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
          {relatedCountries.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-medium text-text-muted">
                Related countries
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {relatedCountries.map((c) => (
                  <Link
                    key={c.code}
                    href={`/countries/${c.code.toLowerCase()}`}
                    className="rounded-full border border-border bg-surface/60 px-3 py-1 text-xs text-text transition-colors hover:border-accent/50 hover:text-accent"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-base font-bold text-text">More guides</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {otherGuides.map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}`}
              className="rounded-xl border border-border bg-surface/30 p-4 transition-colors hover:border-accent/50"
            >
              <p className="text-xs font-semibold text-accent">{g.category}</p>
              <p className="mt-1 text-sm font-semibold text-text">{g.title}</p>
            </Link>
          ))}
        </div>
      </section>
    </ContentShell>
  );
}
