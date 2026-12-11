import type { NextConfig } from 'next';
const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  // Lets CI and local verification build beside a running development server.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  experimental: {
    // Avoid intermittent parallel directory-creation failures on Windows.
    staticGenerationRetryCount: 2,
    staticGenerationMaxConcurrency: 1,
    staticGenerationMinPagesPerWorker: 100,
  },
};
export default config;
