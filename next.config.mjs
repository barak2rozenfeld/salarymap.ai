/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep our hand-authored AGENTS.md; don't let Next regenerate it.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
