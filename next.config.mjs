/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep our hand-authored AGENTS.md; don't let Next regenerate it.
  agentRules: false,
  experimental: { agentUpgrade: false },

  // Permanent (308) redirect of the legacy brand/preview domains to the new
  // production domain salarycompare.ai. Matches the old apex + www, and any
  // *.vercel.app deployment URL, preserving the full path and query.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "salarymap.ai" }],
        destination: "https://salarycompare.ai/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.salarymap.ai" }],
        destination: "https://salarycompare.ai/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "(?<sub>.*)\\.vercel\\.app" }],
        destination: "https://salarycompare.ai/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
