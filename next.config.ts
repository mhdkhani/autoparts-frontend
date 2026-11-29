import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Keep the local Next badge from covering the storefront section-navigation control.
  devIndicators: false,
  // Self-contained server bundle for the Docker prod image (.next/standalone/server.js)
  output: 'standalone',
};

export default nextConfig;
