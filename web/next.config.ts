import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  experimental: { agentFeedback: false },
};

export default config;
