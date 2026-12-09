import { COUNTRIES, DATASET_META, OCCUPATIONS } from "@/lib/data";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://salarycompare.ai";

// Server component: emits WebSite + Dataset structured data for rich results.
export default function JsonLd() {
  const graph = [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "SalaryCompare.ai",
      description:
        "Interactive salary comparison by profession and country, in the context of cost of living and quality of life.",
      inLanguage: "en",
    },
    {
      "@type": "Dataset",
      "@id": `${SITE_URL}/#dataset`,
      name: `Global salary estimates for ${OCCUPATIONS.length} professions across ${COUNTRIES.length} countries`,
      description: DATASET_META.methodology,
      url: SITE_URL,
      isAccessibleForFree: true,
      creator: { "@type": "Organization", name: "SalaryCompare.ai", url: SITE_URL },
      keywords: [
        "salary comparison",
        "salary by country",
        "cost of living",
        "quality of life",
        "software engineer salary",
        "AI engineer salary",
        "data scientist salary",
      ],
      variableMeasured: [
        "Gross annual salary (USD)",
        "Cost of living index",
        "Quality of life index (HDI)",
        "Real spending power",
      ],
      measurementTechnique: DATASET_META.measure,
      dateModified: DATASET_META.generatedAt,
      spatialCoverage: COUNTRIES.map((c) => c.name),
      license: "https://creativecommons.org/licenses/by/4.0/",
      citation: DATASET_META.sources.map((s) => s.name),
      isBasedOn: DATASET_META.sources.map((s) => ({
        "@type": "CreativeWork",
        name: s.name,
        url: s.url,
        license: s.license,
      })),
    },
  ];

  const json = { "@context": "https://schema.org", "@graph": graph };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  );
}
