import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Keep the local Next badge from covering the storefront section-navigation control.
  devIndicators: false,
  // Poll the Docker bind mount so Turbopack can start when host inotify watches run out.
  watchOptions: { pollIntervalMs: 2000 },
  async headers() {
    // Let nginx deliver the panel shell before slower page data and health checks finish.
    return [{ source: '/admin/:path*', headers: [{ key: 'X-Accel-Buffering', value: 'no' }] }];
  },
  // Allow the multipart XLSX and its mapping through the admin proxy (nginx limit: 20 MiB).
  experimental: {
    middlewareClientMaxBodySize: '20mb',
    // Let the development compiler release cached work under memory pressure.
    turbopackMemoryLimit: 512 * 1024 * 1024,
  },
  // Self-contained server bundle for the Docker prod image (.next/standalone/server.js)
  output: 'standalone',
  // Let the product resolver handle old URLs with or without a trailing slash in one hop.
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [{ source: '/:path((?!product/[^/]+/$).+)/', destination: '/:path', permanent: true }];
  },
};

export default nextConfig;
