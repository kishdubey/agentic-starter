import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentFeedback: false, agentUpgrade: false },
};

export default config;
