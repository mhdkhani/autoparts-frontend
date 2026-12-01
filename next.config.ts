import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Keep the local Next badge from covering the storefront section-navigation control.
  devIndicators: false,
  // Allow the multipart XLSX and its mapping through the admin proxy (nginx limit: 20 MiB).
  experimental: { middlewareClientMaxBodySize: '20mb' },
  // Self-contained server bundle for the Docker prod image (.next/standalone/server.js)
  output: 'standalone',
  // Let the product resolver handle old URLs with or without a trailing slash in one hop.
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [{ source: '/:path((?!product/[^/]+/$).+)/', destination: '/:path', permanent: true }];
  },
};

export default nextConfig;
