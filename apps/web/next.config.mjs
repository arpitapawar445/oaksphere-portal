/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The shared Zod package ships CommonJS from the monorepo.
  transpilePackages: ['@oak/validators'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: 'localhost' },
    ],
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1',
  },
  /**
   * Same-origin API proxy. Lets one public URL (e.g. a single free ngrok
   * tunnel on the web port) serve the whole demo: the browser calls
   * <site>/api/v1/* and Next.js forwards it to the API. No existing route
   * uses /api/v1/*, so this only adds a path. Point it elsewhere with
   * API_INTERNAL_URL when the API lives on another host.
   */
  async rewrites() {
    const apiOrigin = process.env.API_INTERNAL_URL ?? 'http://localhost:4000';
    return [
      { source: '/api/v1/:path*', destination: `${apiOrigin}/api/v1/:path*` },
      // Liveness probe (unversioned) — the site's reconnecting banner polls
      // this; without it the banner shows behind a single-tunnel URL.
      { source: '/healthz', destination: `${apiOrigin}/healthz` },
    ];
  },
};

export default nextConfig;
