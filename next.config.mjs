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

  // Baseline security headers. The site is fully static with no user input
  // reflected into HTML, so 'unsafe-inline' for script/style (needed by Next's
  // inline bootstrap and framer-motion inline styles) is an accepted, documented
  // trade-off — see docs/LEGAL_COMPLIANCE_AUDIT.md §Security. When AdSense/GA4
  // land, tighten script-src with nonces and extend img/frame/script/connect
  // allow-lists for Google ad domains.
  async headers() {
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "img-src 'self' data: https://flagcdn.com",
      "font-src 'self' data:",
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self' 'unsafe-inline'",
      "connect-src 'self'",
      "upgrade-insecure-requests",
    ].join("; ");
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
