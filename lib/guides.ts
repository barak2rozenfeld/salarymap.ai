export type GuideSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type Guide = {
  slug: string;
  title: string;
  description: string;
  category: string;
  readMinutes: number;
  publishedAt: string;
  updatedAt: string;
  relatedProfessions: string[];
  relatedCountries: string[];
  sections: GuideSection[];
};

export const GUIDES: Guide[] = [
  {
    slug: "cost-of-living-vs-gross-salary",
    title: "Gross Salary vs. Cost of Living: How to Compare Real Purchasing Power",
    description:
      "Why a higher headline salary does not always mean a higher standard of living, and how purchasing power parity (PPP) and local price levels change global salary rankings.",
    category: "Compensation",
    readMinutes: 5,
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-20",
    relatedProfessions: ["software-engineer", "nurse", "teacher", "accountant"],
    relatedCountries: ["ch", "us", "de", "sg", "pt"],
    sections: [
      {
        heading: "Why headline pay can be misleading",
        paragraphs: [
          "Comparing two job offers strictly by converting annual gross pay into US dollars often produces a distorted picture. Countries with the highest nominal salaries—such as Switzerland, the United States, and Luxembourg—also tend to have significantly higher costs for housing, childcare, dining, and everyday services.",
          "For example, an illustrative $110,000 salary in a high-cost metro area can leave less disposable income at the end of the month than a $70,000 salary in a country with lower rent, universal healthcare, and affordable public transit.",
        ],
      },
      {
        heading: "What Purchasing Power Parity (PPP) actually measures",
        paragraphs: [
          "Purchasing Power Parity (PPP) compares the cost of a standardized basket of goods and services across countries. Instead of using market exchange rates—which fluctuate with interest rates and capital flows—PPP asks how much local currency is required to buy the same everyday living standard.",
          "On SalaryCompare.ai, the cost-of-living index is anchored using World Bank price-level ratios relative to the United States. Dividing nominal pay by the local price level gives an estimate of real domestic purchasing power.",
        ],
      },
      {
        heading: "Three hidden factors beyond the price index",
        paragraphs: [
          "Even after adjusting for national cost of living, three practical factors can significantly change your actual take-home lifestyle:",
        ],
        bullets: [
          "Income tax and social contributions: Progressive tax brackets, payroll taxes, and mandatory pension contributions vary sharply between countries.",
          "Public services included in taxes: Universal healthcare, subsidized university tuition, and public childcare reduce out-of-pocket expenses that private-market countries must pay from net income.",
          "City-level housing dispersion: National averages smooth over major gaps between capital cities (like London, Zurich, or San Francisco) and regional hubs.",
        ],
      },
      {
        heading: "How to use cost-adjusted rankings effectively",
        paragraphs: [
          "Use nominal gross pay when you plan to save in a hard currency, pay off foreign debt, or send remittances abroad, because international expenses are priced at market exchange rates. Use cost-of-living-adjusted pay when you plan to live, rent, and spend locally.",
        ],
      },
    ],
  },
  {
    slug: "evaluating-international-job-offers",
    title: "How to Evaluate an International Job Offer Step by Step",
    description:
      "A practical framework for comparing relocation and remote offers across countries: gross-to-net pay, benefits, housing, currency risk, and quality of life.",
    category: "Career Strategy",
    readMinutes: 6,
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-20",
    relatedProfessions: ["software-engineer", "ai-engineer", "data-scientist", "civil-engineer"],
    relatedCountries: ["us", "gb", "de", "ca", "au", "nl"],
    sections: [
      {
        heading: "1. Benchmark the base salary against local market norms",
        paragraphs: [
          "Before negotiating, check where the offer sits relative to the country median for your profession—not just relative to what you earn today. An offer that looks like a 30% raise from your home country may still be below the local 25th percentile in a higher-wage market.",
          "Start by reviewing the profession's estimated median and 10th–90th percentile spread in the destination country to understand whether the role is priced at entry, mid-level, or senior bands.",
        ],
      },
      {
        heading: "2. Calculate net take-home pay, not just gross",
        paragraphs: [
          "Two countries with identical gross salaries can produce very different monthly bank deposits. Always check the effective income tax rate, employee social security cap, and any statutory 13th-month salary or vacation allowance.",
          "In several European countries, statutory benefits such as employer pension matching, paid parental leave, and generous statutory annual leave form a substantial part of total compensation.",
        ],
      },
      {
        heading: "3. Model your real monthly savings rate",
        paragraphs: [
          "Rather than relying on percentage rules of thumb, build a simple monthly budget in the local currency:",
        ],
        bullets: [
          "Housing: Check actual 1- or 2-bedroom rental listings in neighborhoods within a reasonable commute.",
          "Healthcare & insurance: Confirm whether employer coverage is included and what deductibles or copays apply.",
          "Recurring obligations: Account for student loans, family support, or flights home priced in your home currency.",
        ],
      },
      {
        heading: "4. Factor in quality of life and long-term career trajectory",
        paragraphs: [
          "Compensation is only one axis of relocation. Metrics like the UN Human Development Index (HDI)—which combines life expectancy, education, and income—help highlight countries that pair strong salaries with high infrastructure, safety, and work-life balance.",
          "Also weigh industry density: moving to a major hub for your field can accelerate future salary growth even if your first year's savings rate is modest.",
        ],
      },
    ],
  },
  {
    slug: "highest-paying-countries-for-tech",
    title: "Global Tech Salaries: Why Pay Varies So Widely Across Countries",
    description:
      "An analysis of why software engineers, AI engineers, and data scientists earn dramatically different salaries across North America, Europe, and Asia.",
    category: "Industry Insights",
    readMinutes: 5,
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-20",
    relatedProfessions: ["software-engineer", "ai-engineer", "machine-learning-engineer", "data-scientist"],
    relatedCountries: ["us", "ch", "sg", "gb", "de", "in"],
    sections: [
      {
        heading: "The three-tier global tech pay structure",
        paragraphs: [
          "Technology roles exhibit some of the widest cross-country pay gaps of any profession. In the highest-paying tier—led by the United States and Switzerland—capital concentration, large public software companies, and deep venture ecosystems push senior compensation far above national medians.",
          "A second tier includes Western and Northern Europe, Canada, Australia, Singapore, and Israel, where base salaries are strong relative to local costs, though equity packages are typically smaller than in US hubs. Emerging tech hubs in Eastern Europe, Latin America, and South Asia offer lower nominal pay, but often provide very high local purchasing power for engineers working with international employers.",
        ],
      },
      {
        heading: "Why occupation-group pay gaps differ by country",
        paragraphs: [
          "In some economies, technical professionals earn a steep premium over the national average wage; in more egalitarian labor markets—such as the Nordic countries—wage compression narrows the gap between high-skill tech roles and service or public-sector jobs.",
          "SalaryCompare.ai captures this structural difference by combining national income levels (World Bank GNI per capita) with ILOSTAT occupation-group earnings ratios, rather than scaling every profession by a single flat multiplier.",
        ],
      },
      {
        heading: "Remote work and location-based pay bands",
        paragraphs: [
          "While remote work has increased cross-border hiring, most global employers still use location-based pay bands anchored to local labor markets. Engineers relocating or negotiating remote contracts should compare both the local market median and the employer's headquarters tier to understand their leverage.",
        ],
      },
    ],
  },
  {
    slug: "healthcare-and-nursing-salaries-worldwide",
    title: "Healthcare & Nursing Salaries Worldwide: Public vs. Private Pay Dynamics",
    description:
      "How physicians, nurses, and allied health professionals are paid across countries, and why healthcare funding models shape international pay rankings.",
    category: "Industry Insights",
    readMinutes: 5,
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-20",
    relatedProfessions: ["physician", "nurse", "pharmacist", "dentist"],
    relatedCountries: ["us", "ch", "au", "ca", "gb", "de"],
    sections: [
      {
        heading: "Why healthcare pay does not follow general GDP alone",
        paragraphs: [
          "Healthcare compensation depends heavily on how a country funds and delivers medical care. In largely private or mixed-insurance systems such as the United States and Switzerland, physicians and specialized nurses command substantial premiums.",
          "In predominantly public single-payer systems, pay scales are often set through national collective bargaining. While base salaries may be lower than in private-market systems, public-sector roles frequently offer defined-benefit pensions, predictable overtime rules, and lower malpractice exposure.",
        ],
      },
      {
        heading: "Credentialing and international mobility",
        paragraphs: [
          "Unlike software or design roles, clinical professions require country-specific licensing, language certification, and residency or exam equivalency. When comparing healthcare salaries across borders, factor in both the time and direct cost of credential transfer before calculating net financial upside.",
        ],
      },
      {
        heading: "Balancing pay against shift structure and cost of living",
        paragraphs: [
          "Nurse and physician earnings vary significantly by specialty, night-shift differentials, and regional shortages. Comparing cost-of-living-adjusted pay alongside quality-of-life indicators helps highlight destinations—such as Australia, Canada, and parts of Northern Europe—that combine competitive clinical pay with strong working conditions.",
        ],
      },
    ],
  },
  {
    slug: "understanding-salary-percentiles",
    title: "Understanding Salary Percentiles: Median vs. Mean and the 10th–90th Spread",
    description:
      "Why median salary is more reliable than average salary, how to read 10th, 25th, 75th, and 90th percentiles, and what moves you up the distribution.",
    category: "Data Literacy",
    readMinutes: 4,
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-20",
    relatedProfessions: ["lawyer", "pilot", "accountant", "electrician"],
    relatedCountries: ["us", "gb", "ca", "au"],
    sections: [
      {
        heading: "Why median beats mean for salary data",
        paragraphs: [
          "Salary distributions are almost always right-skewed: a small number of top earners—such as partners at law firms, principal engineers, or senior surgeons—pull the arithmetic average (mean) upward. The median (50th percentile) represents the exact middle worker, making it a much better benchmark for typical pay.",
        ],
      },
      {
        heading: "How to read the 10th to 90th percentile range",
        paragraphs: [
          "Every profession spans a wide range of pay depending on seniority, employer size, and specialization:",
        ],
        bullets: [
          "10th–25th percentile: Typically reflects entry-level workers, junior roles, or lower-cost regional employers.",
          "50th percentile (Median): Represents a fully competent mid-career professional in a standard market.",
          "75th–90th percentile: Reflects senior specialists, team leads, high-margin industries, or major metropolitan hubs.",
        ],
      },
      {
        heading: "How SalaryCompare.ai estimates pay ranges",
        paragraphs: [
          "Where official percentile data is available from the US Bureau of Labor Statistics (BLS OEWS), SalaryCompare.ai uses the occupation's empirical spread shape and scales it to each country's estimated local median. These ranges are illustrative of typical within-role variation and should be read alongside local job postings.",
        ],
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
