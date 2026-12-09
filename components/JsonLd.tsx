import { DATASET_META } from "@/lib/data";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://salarymap.ai";

// Server component: emits WebSite + Dataset structured data for rich results.
export default function JsonLd() {
  const graph = [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "SalaryMap.ai",
      description:
        "Interactive salary comparison by profession and country, in the context of cost of living and quality of life.",
      inLanguage: "en",
    },
    {
      "@type": "Dataset",
      "@id": `${SITE_URL}/#dataset`,
      name: "Global salary estimates by profession and country",
      description: DATASET_META.methodology,
      url: SITE_URL,
      isAccessibleForFree: true,
      creator: { "@type": "Organization", name: "SalaryMap.ai", url: SITE_URL },
      measurementTechnique: DATASET_META.measure,
      dateModified: DATASET_META.generatedAt,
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
